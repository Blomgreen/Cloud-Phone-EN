# Table of contents
- [UiDriver](#uidriver)
  - [Properties](#properties)
  - [Connection management interfaces](#connection-management-interfaces)
    - [UiDriver.connect](#uidriverconnect)
    - [UiDriver.disconnect](#uidriverdisconnect)
  - [Device basic info query interfaces](#device-basic-info-query-interfaces)
    - [UiDriver.getDeviceType](#uidrivergetdevicetype)
    - [UiDriver.getDeviceSn](#uidrivergetdevicesn)
    - [UiDriver.getDeviceModel](#uidrivergetdevicemodel)
    - [UiDriver.getApiLevel](#uidrivergetapilevel)
    - [UiDriver.getSystemVersion](#uidrivergetsystemversion)
  - [Control retrieval interfaces](#control-retrieval-interfaces)
    - [UiDriver.findComponent](#uidriverfindcomponent)
    - [UiDriver.findComponents](#uidriverfindcomponents)
    - [UiDriver.dumpLayout](#uidriverdumplayout)
    - [UiDriver.screenCap](#driverscreencap)
  - [Window retrieval interfaces](#window-retrieval-interfaces)
    - [UiDriver.findWindow](#uidriverfindwindow)
  - [UI operation interfaces](#ui-operation-interfaces)
    - [UiDriver.click](#uidriverclick)
    - [UiDriver.doubleClick](#uidriverdoubleclick)
    - [UiDriver.longClick](#uidriverlongclick)
    - [UiDriver.clickAt](#uidriverclickat)
    - [UiDriver.doubleClickAt](#uidriverdoubleclickat)
    - [UiDriver.longClickAt](#uidriverlongclickat)
    - [UiDriver.swipe](#uidriverswipe)
    - [UiDriver.swipeHold](#uidriverswipehold)
    - [UiDriver.pressHome](#uidriverpresshome)
    - [UiDriver.pressBack](#uidriverpressback)
    - [UiDriver.pressKey](#uidriverpresskey)
    - [UiDriver.triggerCombinationKey](#uidrivertriggercombinationkey)
    - [UiDriver.injectMultiPointerAction](#uidriverinjectmultipointeraction)
    - [UiDriver.waitForIdle](#uidriverwaitforidle)
    - [UiDriver.wait](#uidriverwait)
    - [UiDriver.drag](#uidriverdrag)
    - [UiDriver.fling](#uidriverfling)
    - [UiDriver.mouseClick](#uidrivermouseclick)
    - [UiDriver.mouseDoubleClick](#uidrivermousedoubleclick)
    - [UiDriver.mouseLongClick](#uidrivermouselongclick)
    - [UiDriver.mouseScroll](#uidrivermousescroll)
    - [UiDriver.mouseDrag](#uidrivermousedrag)
    - [UiDriver.mouseMoveTo](#uidrivermousemoveto)
    - [UiDriver.mouseMoveWithTrack](#uidrivermousemovewithtrack)
    - [UiDriver.crownRotate](#uidrivercrownrotate)
  - [Text input interfaces](#text-input-interfaces)
    - [UiDriver.inputText](#uidriverinputtext)
  - [Device command execution interfaces](#device-command-execution-interfaces)
    - [UiDriver.shell](#uidrivershell)
    - [UiDriver.hdc](#uidriverhdc)
  - [App management interfaces](#app-management-interfaces)
    - [UiDriver.startApp](#uidriverstartapp)
    - [UiDriver.hasApp](#uidriverhasapp)
    - [UiDriver.stopApp](#uidriverstopapp)
    - [UiDriver.installApp](#uidriverinstallapp)
    - [UiDriver.uninstallApp](#uidriveruninstallapp)
    - [UiDriver.clearAppData](#uidriverclearappdata)
    - [UiDriver.clearAppCache](#uidriverclearappcache)
    - [UiDriver.getAppInfo](#uidrivergetappinfo)
    - [UiDriver.isAppRunning](#uidriverisapprunning)
    - [UiDriver.currentApp](#uidrivercurrentapp)
    - [UiDriver.getInstalledApps](#uidrivergetinstalledapps)
  - [File operation interfaces](#file-operation-interfaces)
    - [UiDriver.pushFile](#uidriverpushfile)
    - [UiDriver.pullFile](#uidriverpullfile)
    - [UiDriver.hasFile](#uidriverhasfile)
    - [UiDriver.rmFile](#uidriverrmfile)
  - [Screen display management interfaces](#screen-display-management-interfaces)
    - [UiDriver.wakeUpDisplay](#uidriverwakeupdisplay)
    - [UiDriver.closeDisplay](#uidriverclosedisplay)
    - [UiDriver.isDisplayOn](#uidriverisdisplayon)
    - [UiDriver.isDisplayLocked](#uidriverisdisplaylocked)
    - [UiDriver.unlock](#uidriverunlock)
    - [UiDriver.getDisplayRotation](#uidrivergetdisplayrotation)
    - [UiDriver.setDisplayRotation](#uidriversetdisplayrotation)
    - [UiDriver.setDislayAutoRotate](#uidriversetdislayautorotate)
    - [UiDriver.setSleepTime](#uidriversetsleeptime)
    - [UiDriver.restoreSleepTime](#uidriverrestoresleeptime)
    - [UiDriver.getDisplaySize](#uidrivergetdisplaysize)
    - [UiDriver.Screen.startRecordingScreen](#uidriverscreenstartrecordingscreen)
    - [UiDriver.Screen.stopRecordingScreen](#uidriverscreenstoprecordingscreen)
  - [Device log interfaces](#device-log-interfaces)
    - [UiDriver.hilog.startHilog](#uidriverhilogstarthilog)
    - [UiDriver.hilog.stopHilog](#uidriverhilogstophilog)
    - [UiDriver.hilog.getLogs](#uidriverhiloggetlogs)
    - [UiDriver.hilog.setHilogListener](#uidriverhilogsethiloglistener)
    - [UiDriver.hilog.removeHilogListener](#uidriverhilogremovehiloglistener)
- [UiComponent](#uicomponent)
  - [Control operation interfaces](#control-operation-interfaces)
    - [UiComponent.click](#uicomponentclick)
    - [UiComponent.doubleClick](#uicomponentdoubleclick)
    - [UiComponent.longClick](#uicomponentlongclick)
    - [UiComponent.inputText](#uicomponentinputtext)
    - [UiComponent.clearText](#uicomponentcleartext)
    - [UiComponent.scrollSearch](#uicomponentscrollsearch)
    - [UiComponent.scrollToTop](#uicomponentscrolltotop)
    - [UiComponent.scrollToBottom](#uicomponentscrolltobottom)
    - [UiComponent.dragTo](#uicomponentdragto)
    - [UiComponent.pinchOut](#uicomponentpinchout)
    - [UiComponent.pinchIn](#uicomponentpinchin)
  - [Control property query interfaces](#control-property-query-interfaces)
    - [UiComponent.getBounds](#uicomponentgetbounds)
    - [UiComponent.getBoundsCenter](#uicomponentgetboundscenter)
    - [UiComponent.getText](#uicomponentgettext)
    - [UiComponent.getType](#uicomponentgettype)
    - [UiComponent.getKey](#uicomponentgetkey)
    - [UiComponent.getId](#uicomponentgetid)
    - [UiComponent.isClickable](#uicomponentisclickable)
    - [UiComponent.isScrollable](#uicomponentisscrollable)
    - [UiComponent.isLongClickable](#uicomponentislongclickable)
    - [UiComponent.isCheckable](#uicomponentischeckable)
    - [UiComponent.isEnabled](#uicomponentisenabled)
    - [UiComponent.isFocused](#uicomponentisfocused)
    - [UiComponent.isSelected](#uicomponentisselected)
    - [UiComponent.isChecked](#uicomponentischecked)
    - [UiComponent.getHint](#uicomponentgethint)
    - [UiComponent.exist](#uicomponentexist)
- [UiWindow](#uiwindow)
  - [Window operation interfaces](#window-operation-interfaces)
    - [UiWindow.resize](#uiwindowresize)
    - [UiWindow.maximize](#uiwindowmaximize)
    - [UiWindow.minimize](#uiwindowminimize)
    - [UiWindow.close](#uiwindowclose)
    - [UiWindow.focus](#uiwindowfocus)
    - [UiWindow.moveTo](#uiwindowmoveto)
  - [Window property query interfaces](#window-property-query-interfaces)
    - [UiWindow.getBundleName](#uiwindowgetbundlename)
    - [UiWindow.getBounds](#uiwindowgetbounds)
    - [UiWindow.isFocused](#uiwindowisfocused)
    - [UiWindow.isActive](#uiwindowisactive)
    - [UiWindow.exist](#uiwindowexist)
- [BY](#by)
  - [Control selector interfaces](#control-selector-interfaces)
    - [BY.text](#bytext)
    - [BY.key](#bykey)
    - [BY.id](#byid)
    - [BY.type](#bytype)
    - [BY.isAfter](#byisafter)
    - [BY.isBefore](#byisbefore)
    - [BY.within](#bywithin)
    - [BY.inWindow](#byinwindow)
    - [BY.checkable](#bycheckable)
    - [BY.clickable](#byclickable)
    - [BY.longClickable](#bylongclickable)
    - [BY.scrollable](#byscrollable)
    - [BY.enabled](#byenabled)
    - [BY.focused](#byfocused)
    - [BY.selected](#byselected)
    - [BY.checked](#bychecked)
    - [BY.hint](#byhint)
    - [BY.xpath](#byxpath)
- [Data class interfaces](#data-class-interfaces)
  - [DriverCaps](#drivercaps)
  - [WindowFilter](#windowfilter)
  - [PointerMatrix](#pointermatrix)
    - [setPoint](#setpoint)
  - [PointAction](#pointaction)
    - [down](#down)
    - [move_to](#move_to)
    - [hold](#hold)
    - [toPointerMatrix](#topointermatrix)
    - [mergeMultiPointAction](#mergemultipointaction)
  - [KeyCode](#keycode)
  - [Rect](#rect)
  - [Point](#point)
  - [DeviceType](#devicetype)
  - [MatchPattern](#matchpattern)
  - [MouseButton](#mousebutton)
  - [DisplayRotation](#displayrotation)
  - [ResizeDirection](#resizedirection)
  - [LogEntry](#logentry)

# UiDriver

Provides the core capability interfaces for connecting HarmonyOS devices and performing automation operations.

**Import**
```js
import { UiDriver } from "hypium-driver";
```

## Properties
| **Property name** | **Type**       | **Feature description**       |
|---------|--------------|----------------|
| config | DriverConfig | Configures UiDriver-related properties |
## Connection management interfaces

### UiDriver.connect

**Feature description**

Create an automation driver object and connect to the specified device

**Interface definition**

static async connect(opts: DriverCaps)

**Parameter description**

| Parameter name | Type | Description | Required |
|----------|--------|------------|-----------------------------|
| opts | DriverCaps | Connection-related configuration parameters | Yes; the specific options in DriverCaps may be empty |


**Return value description**

Returns the UiDriver object

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function main() {
  let driver = await UiDriver.connect( {} );
  await driver.disconnect();
}
```

### UiDriver.disconnect

**Feature description**

Disconnect and clean up related resources

**Interface definition**

async disconnect()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function main() {
  let driver = await UiDriver.connect( {} );
  await driver.disconnect();
}
```

## Device basic info query interfaces

### UiDriver.getDeviceType

**Feature description**

Read the device type

**Interface definition**

async getDeviceType()

**Parameter description**

None
**Return value description**

string; the device type string

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let getDeviceType = await driver.getDeviceType()
}
```

### UiDriver.getDeviceSn

**Feature description**

Read the device's SN

**Interface definition**

getDeviceSn()

**Parameter description**

None
**Return value description**

string; the corresponding device SN

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let getDeviceSn = driver.getDeviceSn()
}
```

### UiDriver.getDeviceModel

**Feature description**

Read the device model

**Interface definition**

async getDeviceModel()

**Parameter description**

None
**Return value description**

string; the corresponding device model

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let getDeviceModel = await driver.getDeviceModel()
}
```

### UiDriver.getApiLevel

**Feature description**

Read the device's API level

**Interface definition**

async getApiLevel()

**Parameter description**

None
**Return value description**

string; the corresponding device's API level

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let getApiLevel = await driver.getApiLevel()
}
```

### UiDriver.getSystemVersion

**Feature description**

Read the device's system version number

**Interface definition**

async getSystemVersion()

**Parameter description**

None
**Return value description**

string; the device software version

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let getSystemVersion = await driver.getSystemVersion()
}
```

## Control retrieval interfaces

### UiDriver.findComponent

**Feature description**

Find the first control matching the condition and return the control object. This interface always returns a UiComponent object; the search is only triggered when the UiComponent object is actually used. If nothing is found, an exception is thrown; use UiComponent.exist() to check whether the control actually exists.

**Implementation notes**

Control search implemented via the uitest API

**Interface definition**

findComponent(by: By, timeout?: number)

**Parameter description**

| Parameter name | Parameter type | Parameter description | Required |
|---------|--------|----------------|--------------------------------------------|
| by | By | By selector object specifying the find condition | Yes |
| timeout | number | Timeout for control search in ms | No, default the implicitWaitTime set in the DriverConfig configuration |


**Return value description**

Returns the UiComponent object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let findComponent = driver.findComponent(BY.text("Bluetooth"));
}
```

### UiDriver.findComponents

**Feature description**

Find all control objects matching the condition

**Interface definition**

async findComponents(by: By)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|------|------|--------|----|
| by | By | By control type | Yes |

**Return value description**

Returns an array of UiComponent objects

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let findComponents = await driver.findComponents(BY.type("Text"));
}
```

### UiDriver.dumpLayout

**Feature description**

Get the control tree file of the current page

**Interface definition**

async dumpLayout(file_path: string)

**Parameter description**

| Parameter name | Parameter type | Parameter description |
|-----------|--------|------------------|
| file_path | string | Path where the page layout file is saved |

**Return value description**

Control tree file path

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let dumpLayout = await driver.dumpLayout("layout.json");
}
```

### UiDriver.screenCap

**Feature description**

Get the screenshot file

**Interface definition**

async screenCap(file_path: string)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-----------|--------|-----------------------------------|----|
| file_path | string | Path where the screenshot is saved; supports png and jpeg format | Yes |

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.screenCap("test.jpeg");
  await driver.screenCap("test.png");
}
```

## Window retrieval interfaces

### UiDriver.findWindow

**Feature description**

Find windows

**Interface definition**

findWindow(filter: WindowFilter)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|--------|--------------|------------------|----|
| filter | WindowFilter | Input a WindowFilter object | Yes |

**Return value description**

UiWindow object

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let findWindow = driver.findWindow({ bundleName: "com.huawei.hmos.settings" });
}
```

## UI operation interfaces

### UiDriver.click

**Feature description**

Click the specified coordinate position

**Interface definition**

async click(x: number, y: number)

**Parameter description**

| **Parameter name** | **Type** | **Description**  | **Required** |
|---------|--------|---------|--------|
| x | number | x coordinate of the click position | Yes |
| y | number | y coordinate of the click position | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.click(469, 1425);
}
```

### UiDriver.doubleClick

**Feature description**

Double-click the specified coordinate position

**Interface definition**

async doubleClick(x: number, y:number)

**Parameter description**

| **Parameter name** | **Type** | **Description**   | **Required** |
|---------|--------|----------|--------|
| x | number | x coordinate of the click position | Yes |
| y | number | y coordinate of the click position | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.doubleClick(469, 1425)
}
```

### UiDriver.longClick

**Feature description**

Long-press the specified coordinate position

**Interface definition**

async longClick(x: number, y: number)

**Parameter description**

| **Parameter name** | **Type** | **Description**   | **Required** |
|---------|--------|----------|--------|
| x | number | x coordinate of the click position | Yes |
| y | number | y coordinate of the click position | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.longClick(155, 2267)
}
```

### UiDriver.clickAt
**Feature description**

Click the specified coordinate position

**Interface definition**

async clickAt(point: Point)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|---------|--------|-------------|---------|
| point | Point | Click coordinates | Yes |

**Return value description**

None
**Usage example**

```js
import { Point, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.clickAt(new Point(300, 600));
}
```

### UiDriver.doubleClickAt
**Feature description**

Double-click the specified coordinate position

**Interface definition**

async doubleClickAt(point: Point)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|---------|--------|-------------|---------|
| point | Point | Click coordinates | Yes |

**Return value description**

None
**Usage example**

```js
import { Point, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.doubleClickAt(new Point(300, 600));
}
```

### UiDriver.longClickAt
**Feature description**

Long-press the specified coordinate position

**Interface definition**

async longClickAt(point: Point , duration?: number)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|---------|--------|-------------|---------|
| point | Point | Click coordinates | Yes |
| duration | number | Duration in ms | Yes |

**Return value description**

None
**Usage example**
```js
import { Point, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.longClickAt(new Point(300, 600), 1500);
}
```

### UiDriver.swipe

**Feature description**

Simulate a swipe operation

**Interface definition**

async swipe(start_x: number, start_y: number, end_x: number, end_y:number, speed?: number)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|---------|--------|-------------|---------|
| start_x | number | x coordinate of the swipe start position | Yes |
| start_y | number | y coordinate of the swipe start position | Yes |
| end_x | number | x coordinate of the swipe end position | Yes |
| end_y | number | y coordinate of the swipe end position | Yes |
| speed | number | Swipe speed in pixels/second | No, default 600 |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.swipe(519, 2450, 516, 1556, 3000)
}
```

### UiDriver.swipeHold

**Feature description**

Simulate a swipe operation that pauses at the end position. Can simulate drag-swipe (avoiding list inertia scrolling) or gestures that require holding for a while after a partial swipe before releasing.

**Interface definition**

async swipeHold(startX: number, startY: number, endX: number, endY:number, speed: number = 600, hold_time: number = 300)

**Parameter description**

| **Parameter name**   | **Type** | **Description**      | **Required**    |
|-----------|--------|-------------|-----------|
| start_x | number | x coordinate of the swipe start position | Yes |
| start_y | number | y coordinate of the swipe start position | Yes |
| end_x | number | x coordinate of the swipe end position | Yes |
| end_y | number | y coordinate of the swipe end position | Yes |
| speed | number | Swipe speed in pixels/second | No, default 600 |
| hold_time | number | Time to hold at the swipe end position | No, default 300 ms |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  // Pause after swiping
  await driver.swipeHold(1000, 1500, 1000, 1500, 5000, 1000)
}
```

### UiDriver.pressHome

**Feature description**

Simulate pressing the Home key to return to the home screen

**Interface definition**

async pressHome()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.pressHome()
}
```

### UiDriver.pressBack

**Feature description**

Simulate pressing the Back key to return to the home screen

**Interface definition**

async pressBack()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.pressBack()
}
```

### UiDriver.pressKey

**Feature description**

Simulate a single key press operation

**Interface definition**

async pressKey(keycode: KeyCode)

**Parameter description**

| **Parameter name** | **Type**  | **Description**                 | **Required** |
|---------|---------|------------------------|--------|
| keycode | KeyCode | Keyboard code; see the KeyCode constant class for supported codes | Yes |


**Return value description**

None
**Usage example**
```js
import { KeyCode, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.pressKey(KeyCode.BACK)
}
```

### UiDriver.triggerCombinationKey

**Feature description**

Simulate a key-combination press operation

**Interface definition**

async triggerCombineKeys(...keys: KeyCode[])

**Parameter description**

| **Parameter name** | **Type**  | **Description**                | **Required** |
|---------|---------|-----------------------|--------|
| keys | KeyCode | Variadic parameter; accepts 2 to 3 KeyCode values | Yes |

**Return value description**

None
**Usage example**
```js
import { KeyCode, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.triggerCombineKeys(KeyCode.VOLUME_DOWN, KeyCode.POWER)
}
```

### UiDriver.injectMultiPointerAction

**Feature description**

Simulate an injected single-finger or multi-finger custom operation

**Interface definition**

async injectMultiPointerAction(action: PointerMatrix | PointAction, speed: number = 600)

**Parameter description**

| **Parameter name** | **Type**                     | **Description**                  | **Required**  |
|---------|----------------------------|-------------------------|---------|
| action | PointerMatrix or PointAction | Object describing the movement path of one or more fingers | Yes |
| speed | number | Default swipe speed when an action has a specified duration | No, default 600 |

**Return value description**

None
**Usage example**
```js
// Single-finger gesture
let action = new PointAction()
  .down(new Point(500, 500))
  .move_to(new Point(500, 200))
  .hold()
  .move_to(new Point(500, 600))
await driver.injectMultiPointerAction(action)

// Multi-finger operation
let action1 = new PointAction()
  .down(new Point(500, 300))
  .move_to(new Point(500, 1100))
let action2 = new PointAction()
  .down(new Point(500, 1600))
  .move_to(new Point(500, 1150))
let combine_action = PointAction.mergeMultiPointAction([action1, action2])
await driver.injectMultiPointerAction(combine_action)
```

### UiDriver.waitForIdle

**Feature description**

Wait for the UI to become stable

**Interface definition**

async waitForIdle(idleTime: number, timeout: number)

**Parameter description**

| **Parameter name**   | **Type** | **Description**                                   | **Required** |
|-----------|--------|------------------------------------------|--------|
| idle_time | number | Interval used to judge UI stability; the UI is considered stable if no refresh events occur for idle_time | Yes |
| timeout | number | Time after which this interface returns on timeout if the UI never becomes stable, in ms | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.waitForIdle(3000, 3000)
}
```

### UiDriver.wait

**Feature description**

Wait for the specified time

**Interface definition**

async wait(duration: number)

**Parameter description**

| **Parameter name**  | **Type** | **Description**    | **Required** |
|----------|--------|-----------|--------|
| duration | number | Wait time in ms | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.wait(3000)
}
```

###  UiDriver.drag

**Feature description**

Perform a drag operation on the screen

**Interface definition**

async drag(startX: number, startY: number, endX: number, endY: number, speed: number)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|---------|--------|-------------|---------|
| startX | number | x coordinate of the start position | Yes |
| startY | number | y coordinate of the start position | Yes |
| endX | number | x coordinate of the end position | Yes |
| endY | number | y coordinate of the end position | Yes |
| speed | number | Swipe speed in pixels/second | No, default 600 |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.drag(944, 1948, 134, 1930, 300)
}
```

###  UiDriver.fling

**Feature description**

Perform a fling operation (at a higher swipe speed)

**Interface definition**

async fling(startX: number, startY: number, endX: number, endY: number, stepLen: number, speed: number)

**Parameter description**

| **Parameter name** | **Type** | **Description**           | **Required** |
|---------|--------|------------------|--------|
| startX | number | x coordinate of the start position | Yes |
| startY | number | y coordinate of the start position | Yes |
| endX | number | x coordinate of the end position | Yes |
| endY | number | y coordinate of the end position | Yes |
| stepLen | number | Swipe step length; interval between two injected event points | Yes |
| speed | number | Swipe speed in pixels/second | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.fling(944, 1948, 134, 1930, 50, 300)
}
```

### UiDriver.mouseClick

**Feature description**

Mouse click at the specified position

**Interface definition**

async mouseClick(point: Point, btn: MouseButton, key1?: KeyCode, key2?: KeyCode)

**Parameter description**

| **Parameter name** | **Type**      | **Description**  | **Required** |
|---------|-------------|---------|--------|
| point | Point | Click position | Yes |
| btn | MouseButton | The mouse button to click | Yes |
| key1 | KeyCode | Combination key 1 | No |
| key2 | KeyCode | Combination key 2 | No |

**Return value description**

None
**Usage example**
```js
import { Point, MouseButton, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.mouseClick(new Point(300, 600), MouseButton.MOUSE_BUTTON_LEFT)
}
```

### UiDriver.mouseDoubleClick

**Feature description**

Mouse double-click at the specified position

**Interface definition**

async mouseDoubleClick(point: Point, btn: MouseButton, key1?: KeyCode, key2?: KeyCode)

**Parameter description**

| **Parameter name** | **Type**      | **Description**  | **Required** |
|---------|-------------|---------|--------|
| point | Point | Click position | Yes |
| btn | MouseButton | The mouse button to click | Yes |
| key1 | KeyCode | Combination key 1 | No |
| key2 | KeyCode | Combination key 2 | No |

**Return value description**

None
**Usage example**
```js
import { Point, MouseButton, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.mouseDoubleClick(new Point(300, 600), MouseButton.MOUSE_BUTTON_LEFT)
}
```

### UiDriver.mouseLongClick

**Feature description**

Mouse long-press at the specified position

**Interface definition**

async mouseLongClick(point: Point, btn: MouseButton, key1?: KeyCode, key2?: KeyCode)

**Parameter description**

| **Parameter name** | **Type**      | **Description**  | **Required** |
|---------|-------------|---------|--------|
| point | Point | Click position | Yes |
| btn | MouseButton | The mouse button to click | Yes |
| key1 | KeyCode | Combination key 1 | No |
| key2 | KeyCode | Combination key 2 | No |

**Return value description**

None
**Usage example**
```js
import { Point, MouseButton, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.mouseLongClick(new Point(300, 600), MouseButton.MOUSE_BUTTON_LEFT)
}
```

### UiDriver.mouseScroll

**Feature description**

Scroll the mouse wheel

**Interface definition**

async mouseScroll(point: Point, distance: number, key1?: KeyCode, key2?: KeyCode)

**Parameter description**

| **Parameter name**  | **Type**  | **Description**                           | **Required** |
|----------|---------|----------------------------------|--------|
| point | Point | Sets the cursor position before wheel scrolling | Yes |
| distance | number | Scroll distance in mouse-wheel notches; positive scrolls forward, negative scrolls backward | Yes |
| key1 | KeyCode | Combination key 1 | No |
| key2 | KeyCode | Combination key 2 | No |

**Return value description**

None
**Usage example**
```js
import { Point, MouseButton, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.mouseScroll(new Point(300, 600), MouseButton.MOUSE_BUTTON_MIDDLE)
}
```

### UiDriver.mouseDrag

**Feature description**

Hold the Left button and drag

**Interface definition**

async mouseDrag(start: Point, end: Point, speed: number = 600)

**Parameter description**

| **Parameter name** | **Type** | **Description**      | **Required** |
|---------|--------|-------------|--------|
| start | Point | Drag start position | Yes |
| end | Point | Drag end position | Yes |
| speed | number | Drag speed in pixels/second | No |

**Return value description**

None
**Usage example**
```js
import { Point, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.mouseDrag(new Point(300, 600), new Point(600, 600))
}
```

### UiDriver.mouseMoveTo

**Feature description**

Move the mouse cursor to the specified coordinate position, with no movement trajectory

**Interface definition**

async mouseMoveTo(point: Point)

**Parameter description**

| **Parameter name** | **Type** | **Description** | **Required** |
|---------|--------|--------|--------|
| point | Point | Target position coordinates | Yes |

**Return value description**

None
**Usage example**
```js
import { Point, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.mouseMoveTo(new Point(300, 600))
}
```

### UiDriver.mouseMoveWithTrack

**Feature description**

Move the cursor from the specified start position to the end position, including the trajectory

**Interface definition**

async mouseMoveWithTrack(start: Point, end: Point, speed: number = 600)

**Parameter description**

| **Parameter name** | **Type** | **Description**      | **Required** |
|---------|--------|-------------|--------|
| start | Point | Start position coordinates | Yes |
| end | Point | End position coordinates | Yes |
| speed | number | Movement speed in pixels/second | No |

**Return value description**

None
**Usage example**
```js
import { Point, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.mouseMoveWithTrack(new Point(300, 600), new Point(600, 600), 100)
}
```

### UiDriver.crownRotate

**Feature description**

Move the cursor from the specified start position to the end position, including the trajectory

**Interface definition**

async crownRotate(d: number, speed?: number)

**Parameter description**

| **Parameter name** | **Type** | **Description**                  | **Required** |
|---------|--------|-------------------------|--------|
| d | number | Number of crown rotation steps; positive rotates clockwise, negative counterclockwise | Yes |
| speed | number | Rotation speed; range [1, 500]; default 20 | No |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  // Rotate 10 steps clockwise
  await driver.crownRotate(10)
  // Rotate 10 steps counterclockwise
  await driver.crownRotate(-10)
  // Rotate 10 steps clockwise; set speed to 100
  await driver.crownRotate(10, 100)
}
```

## Text input interfaces

### UiDriver.inputText

**Feature description**

Input text at the specified coordinate position

**Interface definition**

async inputText(point: Point, text: string, mode?: InputTextMode)

**Parameter description**

| **Parameter name** | **Type**        | **Description**                                                                                                                                                                             | **Required** |
|---------|---------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------|
| point | Point | Coordinates of the text input target position | Yes |
| text | string | The text content to input | Yes |
| mode | InputTextMode | Configures the text input mode<br/>Default behavior:<br/>1. Text in the specified control is cleared before input by default<br/>2. English text shorter than 200 characters is typed character by character; longer than 200 it is pasted from the clipboard in one step<br/>3. Chinese text is pasted from the clipboard in one step<br/>This parameter can configure:<br/>1. Appending input<br/>2. Direct clipboard input or character-by-character input regardless of text length | No |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  const comp = driver.findComponent(BY.id("mms_input_textarea_id"));
  await comp.inputText("11");
  await driver.wait(1500);
  // Append content
  await comp.inputText("22", { addition: true });
  await driver.wait(1500);
  // Input content using clipboard paste mode
  await comp.inputText("33", { paste: true });
}
```

## Device command execution interfaces

### UiDriver.shell

**Feature description**

Execute a command in the device shell

**Interface definition**

async shell(cmd: string, timeout?: number)

**Parameter description**

| **Parameter name** | **Type** | **Description**                     | **Required** |
|---------|--------|----------------------------|--------|
| cmd | string | The shell command to run | Yes |
| timeout | number | Timeout in ms; default 300 * 1000 ms | No |

**Return value description**

string; the command's echoed output

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.shell("ls -l")
}
```

### UiDriver.hdc

**Feature description**

Execute the hdc command

**Interface definition**

async hdc(cmd: string, timeout?: number)

**Parameter description**

| **Parameter name** | **Type** | **Description**                    | **Required** |
|---------|--------|---------------------------|--------|
| cmd | string | The shell command to run | Yes |
| timeout | number | Timeout in ms; default 120 * 1000 ms | No |

**Return value description**

string; the command's echoed output

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.hdc("--version")
}
```

## App management interfaces

### UiDriver.startApp

**Feature description**

Launch the specified app

**Interface definition**

async startApp(bundle_name: string, ability_name: string)

**Parameter description**

| **Parameter name**      | **Type** | **Description**         | **Required** |
|--------------|--------|----------------|--------|
| bundle_name | string | Bundle name of the app to start | Yes |
| ability_name | string | Name of the ability to start | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility")
}
```

### UiDriver.hasApp

**Feature description**

Check whether the app is installed

**Interface definition**

async hasApp(bundle_name: string)

**Parameter description**

| Parameter name | Type | Description | Required |
|-------------|--------|------|----|
| bundle_name | string | App bundle name | Yes |

**Return value description**

boolean; whether the specified app exists

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.hasApp("com.huawei.hmos.settings")
}
```

### UiDriver.stopApp

**Feature description**

Stop the app

**Interface definition**

async stopApp(bundle_name: string)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|-------------|--------|--------|--------|
| bundle_name | string | App bundle name | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.stopApp("com.huawei.hmos.settings")
}
```

### UiDriver.installApp

**Feature description**

Install the app; supports hap package installation

**Interface definition**

async installApp(file_path: string, extra_options?: str)

**Parameter description**

| **Parameter name**       | **Type** | **Description**       | **Required** |
|---------------|--------|--------------|--------|
| file_path | string | Path of the app installation package | Yes |
| extra_options | string | Extra parameters passed to the bm command | No, default empty |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.installApp("./meituan.hap")
}
```

### UiDriver.uninstallApp

**Feature description**

Uninstall the app

**Interface definition**

async uninstallApp(bundle_name: string)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|-------------|--------|--------|--------|
| bundle_name | string | App bundle name | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.uninstallApp("com.sankuai.hmeituan")
}
```

### UiDriver.clearAppData

**Feature description**

Clear the app data

**Interface definition**

async clearAppData(bundle_name: string)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|-------------|--------|--------|--------|
| bundle_name | string | App bundle name | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.clearAppData("com.sankuai.hmeituan")
}
```

### UiDriver.clearAppCache

**Feature description**

Clear the app cache

**Interface definition**

async clearAppCache(bundle_name: string)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|-------------|--------|--------|--------|
| bundle_name | string | App bundle name | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.clearAppCache("com.sankuai.hmeituan")
}
```

### UiDriver.getAppInfo

**Feature description**

Get the app's detailed installation information

**Interface definition**

async getAppInfo(bundle_name: string)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|-------------|--------|--------|--------|
| bundle_name | string | App bundle name | Yes |

**Return value description**

json object containing various app information: ability, permissions, version number, etc. See the output of the bm dump -n command for details.

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.getAppInfo("com.huawei.hmos.settings")
}
```

### UiDriver.isAppRunning

**Feature description**

Check whether the app process is running

**Interface definition**

async isAppRunning(bundle_name: string)

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|-------------|--------|--------|--------|
| bundle_name | string | App bundle name | Yes |

**Return value description**

boolean; whether the app process is running

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.isAppRunning("com.huawei.hmos.settings")
}
```

### UiDriver.currentApp

**Feature description**

Get the bundle_name and ability_name of the focused foreground app

**Interface definition**

async currentApp()

**Parameter description**

None
**Return value description**

string; in the form bundle_name/ability_name

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.currentApp()
  console.log(ret)
}
```

### UiDriver.getInstalledApps

**Feature description**

Get the bundle names of all installed apps

**Interface definition**

async getInstalledApps()

**Parameter description**

None
**Return value description**

Array of strings; the bundle_names of all installed apps

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.getInstalledApps()
  console.log(ret)
}
```
## File operation interfaces

### UiDriver.pushFile

**Feature description**

Push a file to the device

**Interface definition**

async pushFile(local_file_path: string, remote_file_path: string, timeout?: number)

**Parameter description**

| **Parameter name**          | **Type** | **Description**    | **Required**            |
|------------------|--------|-----------|-------------------|
| local_file_path | string | Local file path | Yes |
| remote_file_path | string | Remote file path | Yes |
| timeout | number | Timeout in ms | No, default 120 * 1000 ms |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.pushFile("./test.json", "/data/local/tmp")
}
```

### UiDriver.pullFile

**Feature description**

Pull a file from the device

**Interface definition**

async pullFile(remote_path: str, local_path: str, timeout?: number)

**Parameter description**

| **Parameter name**          | **Type** | **Description**    | **Required**            |
|------------------|--------|-----------|-------------------|
| local_file_path | string | Local file path | Yes |
| remote_file_path | string | Remote file path | Yes |
| timeout | number | Timeout in ms | No, default 120 * 1000 ms |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.pullFile("/data/local/tmp", "./test/", 3000)
}
```

### UiDriver.hasFile

**Feature description**

Check whether a file or directory exists

**Interface definition**

async hasFile(file_path: string)

**Parameter description**

| **Parameter name**   | **Type** | **Description**       | **Required** |
|-----------|--------|--------------|--------|
| file_path | string | Path of the device-side file to check | Yes |

**Return value description**

boolean; whether the file/directory exists

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.hasFile("/data/local/tmp/test.json")
}
```

### UiDriver.rmFile

**Feature description**

Delete a file or directory

**Interface definition**

async rmFile(file_path: string)

**Parameter description**

| **Parameter name**   | **Type** | **Description**    | **Required** |
|-----------|--------|-----------|--------|
| file_path | string | Path of the file to delete | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.rmFile("/data/local/tmp/test.json")
}
```

## Screen display management interfaces

### UiDriver.wakeUpDisplay

**Feature description**

Turn on the device screen

**Interface definition**

async wakeUpDisplay()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.wakeUpDisplay()
}
```

### UiDriver.closeDisplay

**Feature description**

Turn off the device screen

**Implementation notes**

Implemented via the power-shell suspend command

**Interface definition**

async closeDisplay()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.closeDisplay()
}
```

### UiDriver.isDisplayOn

**Feature description**

Check whether the device screen is on

**Interface definition**

async bool isDisplayOn()

**Parameter description**

None
**Return value description**

boolean; whether the screen is on

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.isDisplayOn()
}
```

### UiDriver.isDisplayLocked

**Feature description**

Check whether the device is locked

**Interface definition**

async isDisplayLocked()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.isDisplayLocked()
}
```

### UiDriver.unlock

**Feature description**

Turn on the screen and unlock; passwordless unlock is supported on phones/pads only

**Interface definition**

async unlock()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.unlock()
}
```

### UiDriver.getDisplayRotation

**Feature description**

Get the screen rotation direction

**Interface definition**

async getDisplayRotation()

**Parameter description**

None
**Return value description**

DisplayRotation enum value indicating the screen rotation direction

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.getDisplayRotation()
}
```

### UiDriver.setDisplayRotation

**Feature description**

Set the screen rotation direction

**Interface definition**

async setDisplayRotation(direction: DisplayRotation)

**Parameter description**

| **Parameter name**   | **Type**          | **Description** | **Required** |
|-----------|-----------------|--------|--------|
| direction | DisplayRotation | Screen rotation direction | No |

**Return value description**

None
**Usage example**
```js
import { DisplayRotation, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.setDisplayRotation(DisplayRotation.ROTATION_90)
  await driver.setDisplayRotation(DisplayRotation.ROTATION_0)
  await driver.setDisplayRotation(DisplayRotation.ROTATION_270)
  await driver.setDisplayRotation(DisplayRotation.ROTATION_180)
}
```

### UiDriver.setDislayAutoRotate

**Feature description**

Set the screen auto-rotate switch

**Interface definition**

async setDislayAutoRotate(enable: boolean)

**Parameter description**

| **Parameter name** | **Type**  | **Description**      | **Required** |
|---------|---------|-------------|--------|
| enable | boolean | Enable/disable screen auto-rotate | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.setDisplayAutoRotate(true)
  await driver.setDisplayAutoRotate(false)
}
```

### UiDriver.setSleepTime

**Feature description**

Set the screen-off time

**Interface definition**

async setSleepTime(sleep_time: number)

**Parameter description**

| **Parameter name**    | **Type** | **Description**      | **Required** |
|------------|--------|-------------|--------|
| sleep_time | number | Screen-off time in ms | No |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.setSleepTime(60000)
}
```

### UiDriver.restoreSleepTime

**Feature description**

Restore the default screen-off time

**Interface definition**

async restoreSleepTime()

**Parameter description**

| **Parameter name**    | **Type** | **Description**      | **Required** |
|------------|--------|-------------|--------|
| sleep_time | number | Screen-off time in ms | No |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.restoreSleepTime()
}
```

###  UiDriver.getDisplaySize

**Feature description**

Get the screen resolution

**Interface definition**

async getDisplaySize()

**Parameter description**

None
**Return value description**

Point object; its x property is the screen width and its y property is the screen height

**Usage example**

```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let ret = await driver.getDisplaySize()
}
```

###	UiDriver.Screen.startRecordingScreen
**Feature description**

Start screen recording

**Interface definition**

async startRecordingScreen()

**Parameter description**

None
**Return value description**

None
**Usage example**

```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.Screen.startRecordingScreen();
  await sleep(5000);
  await driver.Screen.stopRecordingScreen({ 'mp4': 'D:\\mytest.mp4' });
}
```

###	UiDriver.Screen.stopRecordingScreen
**Feature description**

Stop screen recording

**Interface definition**

async stopRecordingScreen(options = { mp4: '' })

**Parameter description**

| **Parameter** | **Type** | **Description** | **Required** |
|---------|--------|-------------|---------|
| mp4 | string | Path where the screen-recording video is saved | No |

**Return value description**

None
**Usage example**

```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.Screen.startRecordingScreen();
  await sleep(5000);
  await driver.Screen.stopRecordingScreen({ 'mp4': 'D:\\mytest.mp4' });
}
```

##	Device log interfaces

###	UiDriver.hilog.startHilog
**Feature description**

Start capturing device logs

**Interface definition**

async startHilog(opts = { })

**Parameter description**

None
**Return value description**

None
**Usage example**

```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  const listener = function (entry) {
    console.log(`${JSON.stringify(entry)}`);
  };
  await driver.hilog.startHilog();
  driver.hilog.setHilogListener(listener);
  await sleep(3000);
  const result = driver.hilog.getLogs();
  console.log(`log length: ${result.length}`);
  driver.hilog.removeHilogListener(listener);
  await driver.hilog.stopHilog();
}
```

###	UiDriver.hilog.stopHilog
**Feature description**

Stop capturing device logs

**Interface definition**

async stopHilog()

**Parameter description**

None
**Return value description**

None
**Usage example**

```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  const listener = function (entry) {
    console.log(`${JSON.stringify(entry)}`);
  };
  await driver.hilog.startHilog();
  driver.hilog.setHilogListener(listener);
  await sleep(3000);
  const result = driver.hilog.getLogs();
  console.log(`log length: ${result.length}`);
  driver.hilog.removeHilogListener(listener);
  await driver.hilog.stopHilog();
}
```

###	UiDriver.hilog.getLogs
**Feature description**

Get device logs

**Interface definition**

getLogs()

**Parameter description**

None
**Return value description**

None
**Usage example**

```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  const listener = function (entry) {
    console.log(`${JSON.stringify(entry)}`);
  };
  await driver.hilog.startHilog();
  driver.hilog.setHilogListener(listener);
  await sleep(3000);
  const result = driver.hilog.getLogs();
  console.log(`log length: ${result.length}`);
  driver.hilog.removeHilogListener(listener);
  await driver.hilog.stopHilog();
}
```

###	UiDriver.hilog.setHilogListener
**Feature description**

Set the log listener

**Interface definition**

setHilogListener(listener)

**Parameter description**

| **Parameter name** | **Type** | **Description**      | **Example**  |**Required**  |
|---------|--------|-------------|---------|---------|
| listener | Function | Handles log records | const listener = function(entry: LogEntry){}; | Yes |


**Return value description**

None
**Usage example**

```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  const listener = function (entry) {
    console.log(`${JSON.stringify(entry)}`);
  };
  await driver.hilog.startHilog();
  driver.hilog.setHilogListener(listener);
  await sleep(3000);
  const result = driver.hilog.getLogs();
  console.log(`log length: ${result.length}`);
  driver.hilog.removeHilogListener(listener);
  await driver.hilog.stopHilog();
}
```

###	UiDriver.hilog.removeHilogListener
**Feature description**

Remove the log listener set via the setHilogListener interface

**Interface definition**

removeHilogListener(listener)

**Parameter description**

| **Parameter name** | **Type** | **Description**      | **Example**  |**Required**  |
|---------|--------|-------------|---------|---------|
| listener | Function | Handles log records | const listener = function(entry: LogEntry){}; | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  const listener = function (entry) {
    console.log(`${JSON.stringify(entry)}`);
  };
  await driver.hilog.startHilog();
  driver.hilog.setHilogListener(listener);
  await sleep(3000);
  const result = driver.hilog.getLogs();
  console.log(`log length: ${result.length}`);
  driver.hilog.removeHilogListener(listener);
  await driver.hilog.stopHilog();
}
```

# UiComponent

Represents a UI control object; provides property querying and operation capabilities for UI elements.

**Import**

```js
import { UiComponent } from "hypium-driver";
```

## Control operation interfaces

### UiComponent.click

**Feature description**

Click the control

**Interface definition**

async click()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  await driver.findComponent(BY.text("Bluetooth")).click();
}
```

### UiComponent.doubleClick

**Feature description**

Double-click the control

**Interface definition**

doubleClick()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  await driver.findComponent(BY.text("Bluetooth")).doubleClick();
}
```

### UiComponent.longClick

**Feature description**

Long-press the control

**Interface definition**

async longClick()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.findComponent(BY.id("AppIcon_Image_com.ohos.contacts_normal")).longClick();
}
```

### UiComponent.inputText

**Feature description**

Input text into the control, clearing the existing content first

**Interface definition**

async inputText(text: string, mode?: InputTextMode)

**Parameter description**

| **Parameter name** | **Type**        | **Description**                                                                                                                                                                                  | **Required** |
|---------|---------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------|
| text | string | The text content to input | Yes |
| mode | InputTextMode | Text input mode; can specify appending or clipboard-paste input<br>Default behavior:<br>1. Text in the specified control is cleared before input by default<br>2. English text shorter than 200 characters is typed character by character; longer than 200 it is pasted from the clipboard in one step<br>3. Chinese text is pasted from the clipboard in one step<br>This parameter can configure:<br>1. Appending input<br>2. Direct clipboard input or character-by-character input regardless of text length | No |

**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  const comp = driver.findComponent(BY.id("mms_input_textarea_id"));
  await comp.inputText("11");
  await driver.wait(1500);
  // Append content
  await comp.inputText("22", { addition: true });
  await driver.wait(1500);
  // Input content using clipboard paste mode
  await comp.inputText("33", { paste: true });
}
```

### UiComponent.clearText

**Feature description**

Clear the content entered in the control

**Interface definition**

async clearText()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.findComponent(BY.type("SearchField")).clearText()
}
```

### UiComponent.scrollSearch

**Feature description**

Scroll within the specified control to search for a control; the caller must ensure the control is scrollable

**Interface definition**

scrollSearch(by: By)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|------|------|--------|----|
| by | By | Control find condition | Yes |

**Return value description**

UiComponent object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let scroll_component = driver.findComponent(BY.type("ListItemGroup").isBefore(BY.type("ScrollBar")))
  let ret = scroll_component.scrollSearch(BY.text("Sound & vibration"))
}
```

### UiComponent.scrollToTop

**Feature description**

Scroll the current scroll-list control to the top; the caller must ensure the control is scrollable

**Interface definition**

async scrollToTop()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let findComponent = driver.findComponent(BY.type("ListItemGroup").isBefore(BY.type("ScrollBar")))
  await findComponent.scrollToTop()
}
```

### UiComponent.scrollToBottom

**Feature description**

Scroll the current scroll-list control to the bottom; the caller must ensure the control is scrollable

**Interface definition**

scrollToBottom()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let findComponent = driver.findComponent(BY.type("ListItemGroup").isBefore(BY.type("ScrollBar")))
  await findComponent.scrollToBottom()
}
```

### UiComponent.dragTo

**Feature description**

Drag this control to the target control's position

**Interface definition**

async dragTo(target: UiComponent)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|--------|-------------|-------------|----|
| target | UiComponent | Control object at the drag end position | Yes |

**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let findComponent1 = driver.findComponent(BY.key("AppIcon_Image_com.huawei.hmsapp.appgalleryMainAbilityentry0_undefined"))
  console.log(findComponent1)
  let findComponent2 = driver.findComponent(BY.id("AppIcon_Image_com.huawei.hmos.settingscom.huawei.hmos.settings.MainAbilityphone_settings0_undefined"))
  await findComponent1.dragTo(findComponent2)
}
```

### UiComponent.pinchOut

**Feature description**

Perform a two-finger zoom-in operation on the control

**Interface definition**

async pinchOut(scale: number)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|------------|--------|----------------|----|
| scale | number | Zoom-in amount; range 1-2 | Yes |
| The larger the value, the greater the zoom-in |        |                |    |

**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let findComponent = driver.findComponent(BY.type("Image"))
  await findComponent.pinchOut(1.5)
}
```

### UiComponent.pinchIn

**Feature description**

Perform a two-finger zoom-out operation on the control

**Interface definition**

async pinchIn(scale: number)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|------------|--------|----------------|----|
| scale | number | Zoom-out amount; range 0-1 | Yes |
| The smaller the value, the greater the zoom-out |        |                |    |

**Return value description**

None
**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let findComponent = driver.findComponent(BY.type("Image"))
  await findComponent.pinchIn(0.5)
}
```

## Control property query interfaces

### UiComponent.getBounds

**Feature description**

Get the control's rectangular bounds

**Interface definition**

async getBounds()

**Parameter description**

None
**Return value description**

Rect object; the control's rectangular region on the screen

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.getBounds();
}
```

### UiComponent.getBoundsCenter

**Feature description**

Get the control's center coordinates

**Interface definition**

async getBoundsCenter()

**Parameter description**

None
**Return value description**

Point object; the control coordinates

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.getBoundsCenter();
}
```

### UiComponent.getText

**Feature description**

Get the control's text property

**Interface definition**

async getText()

**Parameter description**

None
**Return value description**

string; the control's text property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.getText();
}
```

### UiComponent.getType

**Feature description**

Get the control's type property

**Interface definition**

async getType()

**Parameter description**

None
**Return value description**

string; the control's type property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.getType();
}
```

### UiComponent.getKey

**Feature description**

Get the control's key property

**Interface definition**

async getKey()

**Parameter description**

None
**Return value description**

string; the control's key property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.getKey();
}
```

### UiComponent.getId

**Feature description**

Get the control's id

**Interface definition**

async getId()

**Parameter description**

None
**Return value description**

string; the control's id property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.getId();
}
```

### UiComponent.isClickable

**Feature description**

Get the control's clickable property

**Interface definition**

async isClickable()

**Parameter description**

None
**Return value description**

boolean; the control's clickable property

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isClickable();
}
```

### UiComponent.isScrollable

**Feature description**

Query the control's scrollable property

**Interface definition**

async isScrollable()

**Parameter description**

None
**Return value description**

boolean; the control's scrollable property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isScrollable();
}
```

### UiComponent.isLongClickable

**Feature description**

Query the control's longClickable property

**Interface definition**

async isLongClickable()

**Parameter description**

None
**Return value description**

boolean; the control's longClickable property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isLongClickable();
}
```

### UiComponent.isCheckable

**Feature description**

Query the control's checkable property

**Interface definition**

async isCheckable()

**Parameter description**

None
**Return value description**

boolean; the control's checkable property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isCheckable();
}
```

### UiComponent.isEnabled

**Feature description**

Query the control's enabled property

**Interface definition**

async isEnabled()

**Parameter description**

None
**Return value description**

boolean; the control's enabled property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isEnabled();
}
```

### UiComponent.isFocused

**Feature description**

Query the control's focused property

**Interface definition**

async isFocused()

**Parameter description**

None
**Return value description**

boolean; the control's focused property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isFocused();
}
```

### UiComponent.isSelected

**Feature description**

Query the control's selected property

**Interface definition**

async isSelected()

**Parameter description**

None
**Return value description**

boolean; the control's selected property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isSelected();
}
```

### UiComponent.isChecked

**Feature description**

Query the control's checked property

**Interface definition**

async isChecked()

**Parameter description**

None
**Return value description**

boolean; the control's checked property value

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.isChecked();
}
```

### UiComponent.getHint

**Feature description**

Query the control's hint property

**Interface definition**

async getHint()

**Parameter description**

None
**Return value description**

string; the control's hint property value

**Usage example**
```js
import { BY, UiDriver, MatchPattern } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.hint("Search settings", MatchPattern.REGEXP_ICASE));
  let hint: string = await component.getHint();
}
```

### UiComponent.exist

**Feature description**

Check whether the control exists on the current screen

**Interface definition**

async exist()

**Parameter description**

None
**Return value description**

boolean; whether the control exists on screen

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  await driver.startApp("com.huawei.hmos.settings", "com.huawei.hmos.settings.MainAbility");
  let comp = driver.findComponent(BY.type("SearchField").isAfter(BY.type("Search")));
  let ret = await comp.exist();
}
```

# UiWindow

Represents a UI window object; provides property querying and operation capabilities for UI windows.

**Import**

```js
import { UiWindow } from "hypium-driver";
```

## Window operation interfaces


### UiWindow.resize

**Feature description**

Resize the window

**Interface definition**

async resize(width: number, height: number, resize_direction:ResizeDirection)

**Parameter description**

| **Parameter name**          | **Type**          | **Description**    | **Required** |
|------------------|-----------------|-----------|--------|
| width | number | Width of the target window | Yes |
| height | number | Height of the target window | Yes |
| resize_direction | ResizeDirection | Drag position used when resizing the window | Yes |

**Return value description**

None
**Usage example**
```js
import { ResizeDirection, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ bundleName: "com.huawei.hmos.settings" })
  await window_test_app.resize(100, 100, ResizeDirection.UP)
}
```

### UiWindow.maximize

**Feature description**

Maximize the window

**Interface definition**

async maximize()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  await window_test_app.maximize()
}
```

### UiWindow.minimize

**Feature description**

Minimize the window

**Interface definition**

async minimize()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  await window_test_app.minimize()
}
```

### UiWindow.close

**Feature description**

Close the window

**Interface definition**

async close()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  await window_test_app.close()
}
```

### UiWindow.focus

**Feature description**

Give the window focus

**Interface definition**

async focus()

**Parameter description**

None
**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  await window_test_app.focus()
}
```

### UiWindow.moveTo

**Feature description**

Move the window to the specified coordinate position

**Interface definition**

async moveTo(x: number, y: number)

**Parameter description**

| **Parameter name** | **Type** | **Description**   | **Required** |
|---------|--------|----------|--------|
| x | number | x coordinate of the target position | Yes |
| y | number | y coordinate of the target position | Yes |

**Return value description**

None
**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  await window_test_app.moveTo(200, 200)
}
```

## Window property query interfaces


### UiWindow.getBundleName

**Feature description**

Get the app bundle name of the window

**Interface definition**

async getBundleName()

**Parameter description**

None
**Return value description**

string; the app bundle name that owns the window

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  let ret = await window_test_app.getBundleName()
}
```

### UiWindow.getBounds

**Feature description**

Get the region where the window is located

**Interface definition**

async getBounds()

**Parameter description**

None
**Return value description**

Rect; the window's rectangular region

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  let ret = await window_test_app.getBounds()
}
```

### UiWindow.isFocused

**Feature description**

Check whether the window is focused

**Interface definition**

async isFocused()

**Parameter description**

None
**Return value description**

boolean; whether the window is focused

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  let ret = await window_test_app.isFocused()
}
```

### UiWindow.isActive

**Feature description**

Check whether the window is the active window

**Interface definition**

async isActive()

**Parameter description**

None
**Return value description**

boolean; whether the window is the active window

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  let ret = await window_test_app.isActive()
  console.log(ret)
}
```

### UiWindow.exist

**Feature description**

Check whether the window exists on the current screen

**Interface definition**

async exist()

**Parameter description**

None
**Return value description**

boolean; whether the window exists on the current screen

**Usage example**
```js
import { UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let window_test_app = driver.findWindow({ "bundleName": "com.huawei.hmos.settings" })
  let ret = await window_test_app.exist()
}
```

# BY

Represents a control search condition; provides interfaces for describing a control's properties or positional features when searching.

This class does not support direct instantiation; import the static object BY to use it.

**Import**

  ```js
import { BY } from "hypium-driver"
  ```

## Control selector interfaces


### BY.text

**Feature description**

Specify the target control's text property

**Interface definition**

text(text: string, matchPattern: MatchPattern = MatchPattern.EQUALS)

**Parameter description**

| **Parameter name**     | **Parameter type**     | **Description**                | **Required**   |
|--------------|--------------|-----------------------|----------|
| text | string | The text value of the control to search for | Yes |
| matchPattern | MatchPattern | Match pattern; supports MatchPattern types | No, default Exact match |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.text("Bluetooth"))
}
```

### BY.key

**Feature description**

Specify the target control's key property (id and key refer to the same property)

**Interface definition**

key(key: string)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|------|--------|------------|----|
| key | string | The control id value to search for | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.key("bluetooth_entry.title"))
}
```

### BY.id

**Feature description**

Specify the target control's id property (id and key refer to the same property)

**Interface definition**

id(id: string)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|------|--------|------------|----|
| key | string | The control id value to search for | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.id("bluetooth_entry.title"))
}
```

### BY.type

**Feature description**

Specify the target control's type property

**Interface definition**

type(value: string)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|--------|-----------|----|
| value | string | The control type to search for | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.type("Text"))
}
```

### BY.isAfter

**Feature description**

Specify that the target control is located after the control selected via By from another control (in the control tree's depth-first preorder traversal order).

**Interface definition**

isAfter(anchor: By)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|--------|------|---------------|----|
| anchor | By | Another control specified via By | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.checkable(false).isAfter(BY.text("Mobile network")))
}
```

### BY.isBefore

**Feature description**

Specify that the target control is located before another control (in the control tree's depth-first preorder traversal order).

**Interface definition**

isBefore(anchor: By)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|--------|------|---------------|----|
| anchor | By | Another control specified via By | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.checkable(false).isBefore(BY.key("wifi_entry.title")))
}
```

### BY.within

**Feature description**

Specify that the target control is located inside another control (the target control is a descendant node of the other control)

**Interface definition**

within(anchor: By)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|--------|------|---------------|----|
| anchor | By | Another control specified via By | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.text("Bluetooth").within(BY.type("ROW")))
}
```

### BY.inWindow

**Feature description**

Specify that the target control is located in the window with the specified bundle name

**Interface definition**

inWindow(bundle_name: string)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------------|--------|------|----|
| bundle_name | string | App bundle name | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.text('WLAN').inWindow('com.huawei.hmos.settings'))
}
```

### BY.checkable

**Feature description**

Specify the target control's checkable property

**Interface definition**

checkable(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|-------------------|----|
| value | boolean | The target control's checkable property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.checkable(false))
}
```

### BY.clickable

**Feature description**

Specify the target control's clickable property

**Interface definition**

clickable(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|-------------------|----|
| value | boolean | The target control's clickable property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.clickable(false))
}
```

### BY.longClickable

**Feature description**

Specify the target control's longClickable property

**Interface definition**

longClickable(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|-----------------------|----|
| value | boolean | The target control's longClickable property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.longClickable(false))
}
```

### BY.scrollable

**Feature description**

Specify the target control's scrollable property

**Interface definition**

scrollable(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|--------------------|----|
| value | boolean | The target control's scrollable property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.scrollable(false))
}
```

### BY.enabled

**Feature description**

Specify the target control's enabled property

**Interface definition**

enabled(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|-----------------|----|
| value | boolean | The target control's enabled property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.enabled(false))
}
```

### BY.focused

**Feature description**

Specify the target control's focused property

**Interface definition**

focused(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|-----------------|----|
| value | boolean | The target control's focused property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.focused(true))
}
```

### BY.selected

**Feature description**

Specify the target control's selected property

**Interface definition**

selected(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|------------------|----|
| value | boolean | The target control's selected property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.selected(false))
}
```

### BY.checked

**Feature description**

Specify the target control's checked property

**Interface definition**

checked(value: boolean)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|---------|-----------------|----|
| value | boolean | The target control's checked property value | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.checked(false))
}
```

### BY.hint

**Feature description**

Specify the target control's hint property

**Interface definition**

hint(value: string, matchPattern?: MatchPattern)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|--------------|--------------|--------------|----------|
| value | string | The target control's hint property value | Yes |
| matchPattern | MatchPattern | Match pattern | No, default Exact match |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = driver.findComponent(BY.hint("Search settings"));
}
```
### BY.xpath

**Feature description**

Specify the target control's xpath; only supported in driver.findComponentByXpath

**Interface definition**

xpath(value: string)

**Parameter description**

| Parameter name | Parameter type | Description | Required |
|-------|--------|------------|----|
| value | string | The target control's xpath | Yes |

**Return value description**

Returns a By object

**Usage example**
```js
import { BY, UiDriver } from "hypium-driver";

async function example(driver: UiDriver) {
  let component = await driver.findComponentByXpath(BY.xpath("//\*\[@hint='Search settings'\]"));
}
```
# Data class interfaces

## DriverCaps

**Feature description**

Configuration related to UiDriver creation.

**Import notes**

interface; no import needed.

**Properties**

| **Name**         | **Type**     |  **Description**      |
|------------|--------|-----------|
| deviceSn | string | Device serial number; if not set, connects to the first device from hdc list targets by default |
| udid | string | Device serial number; same as deviceSn -- udid takes priority |
| hdcHost | string | IP address of the hdc server; uses the local hdc server by default |
| hdcPort | number | Port of the hdc server; default 8710 |
| hdcExecTimeout | number | hdc command execution timeout; default 10000 ms |
| rpcTimeout | number | Timeout for communication with the device side; default 300000 ms |
| implicitWaitTime | number | Default timeout waiting for a control to appear when searching; default 4000 ms |
| samplingTime | number | Interval between injected events; default 15 ms |

**Return value description**

None
**Usage example**
```js
await UiDriver.connect({ deviceSn: 'sn' })
```

## WindowFilter

**Feature description**

Used in the UiDriver.findWindow interface to filter the windows being searched by attributes such as bundle name.

**Import notes**

interface; no import needed

**Properties**

| **Property name**   | **Property type** | **Description**    |
|------------|----------|-----------|
| title | string | Window title |
| bundleName | string | The app bundle name of the window |
| focused | string | Whether the window is focused |
| actived | string | Whether the window is the active window |

**Return value description**

None
**Usage example**
```js
let window_name = await driver.findWindow({ focused: true }).getBundleName()
```

## Point

**Feature description**

Represents a coordinate point

**Import notes**

```js
import { Point } from 'hypium-driver'

```
**Properties**

| **Property name** | **Property type** | **Description** |
|----------|----------|--------|
| x | number | x coordinate value |
| y | number | y coordinate value |

**Usage example**
```js
let p = new Point(300, 600);
```

## PointerMatrix

**Feature description**

Describe the operation points of a multi-finger custom operation

**Import notes**
```js
import { PointerMatrix } from 'hypium-driver'

```
### setPoint

**Feature description**

Set a coordinate point for an operation

**Interface definition**

setPoint(fingerIndex: number, stepIndex: number, point: Point, delay?:number)

**Parameter description**

| **Parameter name**     | **Type**          | **Description**     | **Required** |
|-------------|-----------------|------------|--------|
| fingerIndex | number | Finger index, starting from 0 | Yes |
| stepIndex | number | Event point index, starting from 0 | Yes |
| point | Point | Event point coordinates | Yes |
| delay | number | Pause time at this point | No |
| In ms | By default computed from the final injected speed |            |        |

**Return value description**

None
**Usage example**
```js
let p = new PointerMatrix(3, 2);
p.setPoint(0, 0, new Point(300, 600));
p.setPoint(0, 1, new Point(300, 700));
p.setPoint(0, 2, new Point(300, 800));
p.setPoint(1, 0, new Point(600, 600));
p.setPoint(1, 1, new Point(600, 700));
p.setPoint(1, 2, new Point(600, 800));
await driver.injectMultiPointerAction(p, 3000);
```

## PointAction

**Feature description**

Describe a single-finger custom operation path

**Import notes**

```js
import { PointAction } from 'hypium-driver'
```

### down

**Feature description**

Describe a finger press-down operation

**Interface definition**

down(pos: Point, duration: number = 50)

**Parameter description**

| **Parameter name**  | **Type** | **Description**      | **Required** |
|----------|--------|-------------|--------|
| pos | Point | Press position | Yes |
| duration | number | Operation duration in ms | No, default 50 |

**Return value description**

PointAction; returns the object itself, supports chaining

**Usage example**
```js
// Multi-finger operation
let action1 = new PointAction()
  .down(new Point(500, 300))
  .move_to(new Point(500, 1100))
let action2 = new PointAction()
  .down(new Point(500, 1600))
  .move_to(new Point(500, 1150))
let combine_action = PointAction.mergeMultiPointAction([action1, action2])
await driver.injectMultiPointerAction(combine_action)
// Single-finger gesture
let action = new PointAction()
  .down(new Point(500, 500))
  .move_to(new Point(500, 200))
  .hold()
  .move_to(new Point(500, 600))
await driver.injectMultiPointerAction(action)
```

### move_to

**Feature description**

Describe a finger movement operation

**Interface definition**

move_to(pos: Point, duration: number = 500)

**Parameter description**

| **Parameter name**  | **Type** | **Description**      | **Required**  |
|----------|--------|-------------|---------|
| pos | Point | Press position | Yes |
| duration | number | Operation duration in ms | No, default 500 |

**Return value description**

PointAction; returns the object itself, supports chaining

**Usage example**
```js
// Single-finger gesture
let action = new PointAction()
  .down(new Point(500, 500))
  .move_to(new Point(500, 200))
  .hold()
  .move_to(new Point(500, 600))
await driver.injectMultiPointerAction(action)
```
### hold

**Feature description**

Describe a finger pause operation

**Interface definition**

hold(duration: number = 1000)

**Parameter description**

| **Parameter name**  | **Type** | **Description**    | **Required**   |
|----------|--------|-----------|----------|
| duration | number | Pause duration in ms | No, default 1000 |

**Return value description**

PointAction; returns the object itself, supports chaining

**Usage example**
```js
// Single-finger gesture
let action = new PointAction()
  .down(new Point(500, 500))
  .move_to(new Point(500, 200))
  .hold()
  .move_to(new Point(500, 600))
await driver.injectMultiPointerAction(action)
```
### toPointerMatrix

**Feature description**

Convert the current data object to a PointerMatrix object

**Interface definition**

toPointerMatrix()

**Parameter description**

**None**

**Return value description**

PointerMatrix object

**Usage example**
```js
let action = new PointAction()
  .down(new Point(500, 500))
  .move_to(new Point(500, 200))
  .hold()
  .move_to(new Point(500, 600))
action.toPointerMatrix()
```
### mergeMultiPointAction

**Feature description**

Merge multiple single-finger PointAction objects into a PointMatrix describing the complete operation

**Interface definition**

static mergeMultiPointAction(point_action_list: PointAction[])

**Parameter description**

| **Parameter name**           | **Type** | **Description**                 | **Required** |
|-------------------|--------|------------------------|--------|
| point_action_list | PointAction[] | Array of PointAction objects to merge | Yes |

**Return value description**

PointerMatrix object; returns the merged PointerMatrix object describing multiple finger operations

**Usage example**
```js
// Multi-finger operation
let action1 = new PointAction()
  .down(new Point(500, 300))
  .move_to(newPoint(500, 1100))
let action2 = new PointAction()
  .down(new Point(500, 1600))
  .move_to(newPoint(500, 1150))
let combine_action = PointAction.mergeMultiPointAction([action1, action2])
await driver.injectMultiPointerAction(combine_action)
```
## KeyCode

**Feature description**

Key keyboard-code enum values

**Import notes**

```js
import { KeyCode } from 'hypium-driver'
```

**Constants**

See the keyboard code constant description

<https://developer.huawei.com/consumer/cn/doc/harmonyos-references-V5/js-apis-keycode-V5>

## Rect

**Feature description**

Represents a rectangular area

**Import notes**

```js
import { Rect } from 'hypium-driver'
```
**Properties**

| **Property name** | **Property type** | **Description**    |
|----------|----------|-----------|
| left | number | The x coordinate of the left edge |
| top | number | The y coordinate of the top edge |
| right | number | The x coordinate of the right edge |
| bottom | number | The y coordinate of the bottom edge |

## DeviceType

**Feature description**

Device type enum values

**Import notes**

```js
import { DeviceType } from 'hypium-driver'
```
**Constants**

| Name | Type | Value | Description |
|--------|--------|--------|------|
| PHONE  | string | phone  | Phone |
| TABLET | string | tablet | Tablet |

## MatchPattern

**Feature description**

Enum values for the matching strategy used when comparing two values

**Import notes**

```js
import { MatchPattern } from 'hypium-driver'
```
**Constants**

| Name | Type | Value | Description |
|-------------|--------|---|------|
| EQUALS      | number | 0 | Exact match |
| STARTS_WITH | number | 1 | Starts-with match |
| ENDS_WITH   | number | 2 | Ends-with match |
| CONTAINS    | number | 3 | Contains match |

## MouseButton

**Feature description**

Mouse button enum values

**Import notes**

```js
import { MouseButton } from 'hypium-driver'
```
**Constants**

| Name | Type | Value | Description |
|---------------------|--------|---|------|
| MOUSE_BUTTON_LEFT   | number | 0 | Left button |
| MOUSE_BUTTON_RIGHT  | number | 1 | Right button |
| MOUSE_BUTTON_MIDDLE | number | 2 | Middle button |

##  DisplayRotation

**Feature description**

Screen rotation direction enum values

**Import notes**

```js
import { DisplayRotation } from 'hypium-driver'
```
**Constants**

| Name | Type | Value | Description |
|--------------|--------|---|-----------|
| ROTATION_0   | number | 0 | Default display orientation    |
| ROTATION_90  | number | 1 | Rotate 90° clockwise  |
| ROTATION_180 | number | 2 | Rotate 180° clockwise |
| ROTATION_270 | number | 3 | Rotate 270° clockwise |

##  ResizeDirection

**Feature description**

Enum values for the resize direction when resizing a window

**Import notes**

```js
import { ResizeDirection } from 'hypium-driver'
```
**Constants**

| Name | Type | Value | Description |
|------------|--------|---|---------|
| LEFT       | number | 0 | Drag the left border to resize |
| RIGHT      | number | 1 | Drag the right border to resize |
| UP         | number | 2 | Drag the top border to resize |
| DOWN       | number | 3 | Drag the bottom border to resize |
| LEFT_UP    | number | 4 | Drag the top-left corner to resize |
| LEFT_DOWN  | number | 5 | Drag the bottom-left corner to resize |
| RIGHT_UP   | number | 6 | Drag the top-right corner to resize |
| RIGHT_DOWN | number | 7 | Drag the bottom-right corner to resize |

## LogEntry

**Feature description**

The hilog log record content.

**Import notes**

```js
import type { LogEntry } from "hypium-driver/lib/types";
```

**Properties**

| Name | Type | Description |
|------------|--------|-----------|
| timestamp | number | Timestamp of the log record |
| level	 | string | Log record level. Currently always ALL |
| message | string | Log record content output line by line |
