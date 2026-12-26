/**
 * Minimal Prometheus metric primitives (text format 0.0.4).
 *
 * Why not prom-client: the backend already keeps dependencies few, and pulling a dependency chain in for five metrics is not worth it.
 * More importantly, the real risk here is "runaway label cardinality" — device serials and sessionKeys are high-cardinality values,
 * and once written in as labels, process memory grows monotonically with the request count. A hand-rolled implementation can drop
 * excess series within a hard per-metric cap and expose the drop count.
 */

/** Maximum label combinations kept per metric; new series beyond this are dropped and counted. */
const MAX_SERIES_PER_METRIC = 500;

/** @type {Array<{name: string, help: string, type: string, render: () => string[]}>} */
const definitions = [];

/** @type {Map<string, number>} Dropped sample counts, by metric name. */
const droppedByMetric = new Map();

function escapeLabelValue(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n");
}

/** Labels are sorted by name and rendered as `a="1",b="2"`, doubling as the series' stable key. */
function renderLabelSet(labels) {
  const entries = Object.entries(labels ?? {});

  if (entries.length === 0) {
    return "";
  }

  return entries
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([name, value]) => `${name}="${escapeLabelValue(value)}"`)
    .join(",");
}

function formatValue(value) {
  if (!Number.isFinite(value)) {
    return "0";
  }
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(6)));
}

function formatSeriesLine(name, labels, value) {
  return labels ? `${name}{${labels}} ${formatValue(value)}` : `${name} ${formatValue(value)}`;
}

function countDropped(metricName) {
  droppedByMetric.set(metricName, (droppedByMetric.get(metricName) ?? 0) + 1);
}

/** The series set under one metric: enforces the cardinality cap and counts drops. */
function createSeriesMap(metricName) {
  const entries = new Map();

  return {
    entries,
    get(labels) {
      const key = renderLabelSet(labels);
      const found = entries.get(key);

      if (found) {
        return found;
      }

      if (entries.size >= MAX_SERIES_PER_METRIC) {
        countDropped(metricName);
        return null;
      }

      const series = { labels: key };
      entries.set(key, series);
      return series;
    },
  };
}

function register(definition) {
  definitions.push(definition);
}

/**
 * Counter: only ever increases, reset to zero on process restart (Prometheus rate() handles resets).
 * @param {string} name
 * @param {string} help
 */
export function defineCounter(name, help) {
  const seriesMap = createSeriesMap(name);

  register({
    name,
    help,
    type: "counter",
    render() {
      const lines = [];
      for (const series of seriesMap.entries.values()) {
        lines.push(formatSeriesLine(name, series.labels, series.value ?? 0));
      }
      return lines;
    },
  });

  return {
    name,
    /** @param {Record<string, string>} [labels] */
    inc(labels = {}, delta = 1) {
      const series = seriesMap.get(labels);
      if (series) {
        series.value = (series.value ?? 0) + delta;
      }
    },
  };
}

/**
 * Gauge: an instantaneous value that can go up and down (WS connections, in-flight sessions).
 * @param {string} name
 * @param {string} help
 */
export function defineGauge(name, help) {
  const seriesMap = createSeriesMap(name);

  register({
    name,
    help,
    type: "gauge",
    render() {
      const lines = [];
      for (const series of seriesMap.entries.values()) {
        lines.push(formatSeriesLine(name, series.labels, series.value ?? 0));
      }
      return lines;
    },
  });

  const write = (labels, delta) => {
    const series = seriesMap.get(labels);
    if (series) {
      // Counting gauges must not go negative: one leaked decrement would make dashboards show negative connection counts for a long time
      series.value = Math.max(0, (series.value ?? 0) + delta);
    }
  };

  return {
    name,
    /** @param {Record<string, string>} [labels] */
    inc(labels = {}) {
      write(labels, 1);
    },
    /** @param {Record<string, string>} [labels] */
    dec(labels = {}) {
      write(labels, -1);
    },
    /** @param {Record<string, string>} [labels] @param {number} value */
    set(labels = {}, value) {
      const series = seriesMap.get(labels);
      if (series) {
        series.value = Number.isFinite(value) ? value : 0;
      }
    },
  };
}

/**
 * Histogram (fixed buckets): records count/sum and the cumulative count per bucket.
 * @param {string} name
 * @param {string} help
 * @param {number[]} buckets Bucket upper bounds in seconds
 */
export function defineHistogram(name, help, buckets) {
  const seriesMap = createSeriesMap(name);
  const sortedBuckets = [...buckets].sort((left, right) => left - right);

  const emptyValues = () => ({
    counts: new Array(sortedBuckets.length).fill(0),
    sum: 0,
    count: 0,
  });

  register({
    name,
    help,
    type: "histogram",
    render() {
      const lines = [];

      for (const series of seriesMap.entries.values()) {
        const values = series.values ?? emptyValues();
        sortedBuckets.forEach((bucket, index) => {
          const le = `le="${bucket}"`;
          lines.push(
            formatSeriesLine(name, series.labels ? `${series.labels},${le}` : le, values.counts[index]),
          );
        });
        const inf = 'le="+Inf"';
        lines.push(formatSeriesLine(name, series.labels ? `${series.labels},${inf}` : inf, values.count));
        lines.push(formatSeriesLine(`${name}_sum`, series.labels, values.sum));
        lines.push(formatSeriesLine(`${name}_count`, series.labels, values.count));
      }

      return lines;
    },
  });

  return {
    name,
    /** @param {Record<string, string>} [labels] @param {number} seconds */
    observe(labels = {}, seconds) {
      const series = seriesMap.get(labels);
      if (!series) {
        return;
      }

      series.values ??= emptyValues();
      const value = Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
      series.values.sum += value;
      series.values.count += 1;

      for (let index = 0; index < sortedBuckets.length; index += 1) {
        if (value <= sortedBuckets[index]) {
          series.values.counts[index] += 1;
        }
      }
    },
  };
}

/**
 * Gauge evaluated at scrape time: quantities like cast session count already have an authoritative source (the session store);
 * hand-maintained inc/dec would eventually drift from reality, so the value is computed fresh on every scrape.
 * @param {string} name
 * @param {string} help
 * @param {() => number} collect
 */
export function defineCollectedGauge(name, help, collect) {
  register({
    name,
    help,
    type: "gauge",
    render() {
      const value = Number(collect());
      return [formatSeriesLine(name, "", Number.isFinite(value) ? value : 0)];
    },
  });

  return { name };
}

/** Render as Prometheus text format; metrics without samples output only HELP/TYPE. */
export function renderMetrics() {
  const lines = [];

  for (const definition of definitions) {
    lines.push(`# HELP ${definition.name} ${definition.help}`);
    lines.push(`# TYPE ${definition.name} ${definition.type}`);
    lines.push(...definition.render());
  }

  const dropped = [...droppedByMetric.entries()].filter(([, count]) => count > 0);

  if (dropped.length > 0) {
    lines.push("# HELP cloud_phone_metrics_dropped_series_total Samples dropped for exceeding the per-metric series limit");
    lines.push("# TYPE cloud_phone_metrics_dropped_series_total counter");
    for (const [metricName, count] of dropped) {
      lines.push(
        formatSeriesLine(
          "cloud_phone_metrics_dropped_series_total",
          `metric="${escapeLabelValue(metricName)}"`,
          count,
        ),
      );
    }
  }

  return `${lines.join("\n")}\n`;
}
