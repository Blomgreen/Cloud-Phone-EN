# DevEco Testing Hypium 6.1.0.210 (reference documentation)

This directory holds the API documentation extracted from `devecotesting-hypium-6.1.0.210`, for reference while integrating Cloud-Phone's HarmonyOS cast/automation.

## Contents

| Path | Description |
|------|------|
| `hypium-6.1.0.210/readme.md` | pip installation order (xdevice -> hypium) |
| `hypium-6.1.0.210/CHANGELOG.txt` | Version history; 5.0.3.100 notes the uitest agent conflict with the cast plugin |
| `hypium-6.1.0.210/doc/hypium_api_6.1.0.210.md` | Python UiDriver API |
| `hypium-driver-js-6.1.0210/api_reference.md` | Node hypium-driver API |

## Key points of the Cloud-Phone HarmonyOS cast implementation

- **Connection tool**: HDC (not ADB), default service port 8710
- **Device agent**: `agent.so` + `uitest start-daemon singleness`
- **Port forwarding**: `hdc fport tcp:<local> tcp:8012`
- **Live screen**: uitest `Captures.startCaptureScreen` -> JPEG stream (not H.264)
- **Touch**: Hypium RPC `Gestures.touchDown` / `touchMove` / `touchUp` (ECHO/hdckit real-time drag); `Driver.click` / `Driver.swipe` remain available for single-shot actions

Runtime resources:

- `backend/bin/hdc/<platform>/` - HDC executables
- `backend/assets/harmony/uitest_agent_v1.1.0.so` - uitest agent (obtainable from hmdriver2 or the DevEco SDK)

Implementation code: `backend/node/src/services/hdc/`, `harmony-cast/`, `harmony-device.js`
