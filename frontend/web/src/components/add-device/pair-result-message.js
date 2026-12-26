/**
 * Pairing-result copy assembly (extracted from AddDeviceModal in T-430).
 *
 * The pair-code and QR paths, with success and failure outcomes - four places in total - must all
 * produce the same `{ok, message, connectOk, connectMessage}` shape; keeping them here ensures they
 * do not each write their own version, and avoids drift like "pairing failed but the connect hint still says success".
 */
export function formatPairConnectMessage(connect, translate) {
  if (!connect) {
    return translate("devices.addDeviceModal.pairCode.connectSkipped");
  }

  if (connect.success) {
    return (
      connect.connectedEndpoint ||
      connect.attempts?.find((item) => item.ok)?.endpoint ||
      translate("devices.addDeviceModal.pairCode.connectSuccess")
    );
  }

  const failedAttempt = connect.attempts?.find((item) => !item.ok && item.output);
  return failedAttempt?.output || translate("devices.addDeviceModal.pairCode.connectFailed");
}

export function formatPairMessage(result, translate) {
  return (
    result?.pair?.output ||
    result?.message ||
    translate("devices.addDeviceModal.pairCode.pairSuccess")
  );
}

export function buildPairResult(result, translate) {
  return {
    ok: Boolean(result?.success),
    message: formatPairMessage(result, translate),
    connectOk: Boolean(result?.connect?.success),
    connectMessage: formatPairConnectMessage(result?.connect, translate),
  };
}

export function buildPairFailure(message, translate) {
  return {
    ok: false,
    message,
    connectOk: false,
    connectMessage: translate("devices.addDeviceModal.pairCode.connectSkipped"),
  };
}
