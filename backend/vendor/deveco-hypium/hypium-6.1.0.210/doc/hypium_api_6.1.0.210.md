**Bundled Hypium version: 6.1.0.210**

# hypium.action.app.launcher

**Type**: `module`

## Launcher

**Type**: `class`

**Description**

Home-screen operations, including swiping to find and open an app, returning to the home screen, etc.; phones only

**Import**

```python
from hypium.action.app.launcher import Launcher
```

### find_component

```python
def find_component(driver: UiDriver, selector: By, max_swipe_times: int = 8) -> UiComponent
```

**Owning module**: `hypium.action.app.launcher`

**Owning class**: `Launcher`

**Type**: function

**Description**

Swipe on the home screen to find the specified control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| selector | Control find condition specified by a By object |
| max_swipe_times | Maximum number of home-screen swipes when searching for an app |

**Return value**

No return value description

**Example**

```python
# Swipe on the home screen to find the control with key "card"
component = Launcher.find_component(driver, BY.key("card"))
```

### start_app

```python
def start_app(driver: UiDriver, app_name: str, match_pattern: MatchPattern = MatchPattern.EQUALS, max_swipe_times: int = 8)
```

**Owning module**: `hypium.action.app.launcher`

**Owning class**: `Launcher`

**Type**: function

**Description**

Swipe on the home screen to find the app named app_name and tap to open it

**Parameter description**

| Parameter name | Description |
| --- | --- |
| app_name | Name of the app to find (the name the user sees, not the bundle name; the text or description shown by the UiView tool) |
| max_swipe_times | Maximum number of home-screen swipes when searching for an app |

**Return value**

No return value description

**Example**

```python
# Tap on the home screen to launch Douyin
Launcher.start_app(driver, "Douyin")
```

### go_home

```python
def go_home(driver: UiDriver)
```

**Owning module**: `hypium.action.app.launcher`

**Owning class**: `Launcher`

**Type**: function

**Description**

Return to the home screen by pressing the home key; if on another page, pressing the home key twice in a row is usually required to guarantee returning to the home screen

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Return to the home screen
Launcher.go_home(driver)
```

### clear_recent_task

```python
def clear_recent_task(driver: UiDriver, clear_button_id: str = None)
```

**Owning module**: `hypium.action.app.launcher`

**Owning class**: `Launcher`

**Type**: function

**Description**

Enter the recents screen and clear background apps

**Parameter description**

| Parameter name | Description |
| --- | --- |
| clear_button_id | Optional; id of the clear button on the recents screen; uses the default id if not set |

**Return value**

No return value description

**Example**

```python
# Enter the recents screen and clear background apps
Launcher.clear_recent_task(driver)
```

# hypium.action.device.uidriver

**Type**: `module`

## UiDriver

**Type**: `class`

**Description**

The core Ui test functionality class for devices; provides common features such as control search, device clicks, swipe operations, and app start/stop

**Import**

```python
from hypium.action.device.uidriver import UiDriver
```

### close_display

```python
def close_display()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Turn off the screen; no action if the screen is already off

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Turn the screen off
driver.close_display()
```

### unlock

```python
def unlock()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Wake and unlock the screen

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Wake and unlock the screen
driver.unlock()
```

### set_sleep_time

```python
def set_sleep_time(sleep_time: float)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Set the screen-off time; note that the time set by this interface takes effect only temporarily and does not change the screen-off time set in the system settings,
After the screen turns off once, the screen-off time set in the Settings app will be restored

**Parameter description**

| Parameter name | Description |
| --- | --- |
| sleep_time | Screen-off time in seconds |

**Return value**

No return value description

**Example**

```python
# Set the screen-off time to 600 seconds
driver.set_sleep_time(600)
```

### restore_sleep_time

```python
def restore_sleep_time()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Restore the screen-off time set in the Settings app. Note that driver.set_sleep_time must be called first for this interface to work, otherwise
will fail.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Set the screen-off time to 600 seconds
driver.set_sleep_time(600)
# Restore the screen-off time set in the Settings app
driver.restore_sleep_time()
```

### add_hook

```python
def add_hook(hook_type, hook_id, callback)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Add an operation event hook

**Parameter description**

| Parameter name | Description |
| --- | --- |
| hook_type | The event type that triggers the hook function; currently only EventManager.EVENT_UI_ACTION_START is supported, which fires before the framework performs a device operation |
| hook_id | Custom id of the hook function; each id corresponds to one hook function. The same id overwrites the existing hook; different ids can register multiple hook functions |
| callback | Hook function with signature callback(event_type: str, param: dict) |

**Return value**

No return value description

**Example**

```python
from hypium.utils.event_manager import EventManager
# Add a hook function print_test to the EventManager.EVENT_UI_ACTION_START event; the hook id is perf_hook
driver.add_hook(EventManager.EVENT_UI_ACTION_START, "perf_hook", print_test)
```

### remove_hook

```python
def remove_hook(hook_type, hook_id)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Remove the operation event hook

**Parameter description**

| Parameter name | Description |
| --- | --- |
| hook_type | The event type that triggers the hook function; currently only EventManager.EVENT_UI_ACTION_START is supported, which fires before the framework performs a device operation |
| hook_id | Custom id of the hook function; each id corresponds to one hook function |

**Return value**

No return value description

**Example**

```python
from hypium.utils.event_manager import EventManager
# Remove the hook with id perf_hook from the EventManager.EVENT_UI_ACTION_START event
driver.remove_hook(EventManager.EVENT_UI_ACTION_START, "perf_hook")
```

### remove_all_hooks

```python
def remove_all_hooks(hook_type)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Remove all hooks for the specified event

**Parameter description**

| Parameter name | Description |
| --- | --- |
| hook_type | The event type that triggers the hook function |

**Return value**

No return value description

**Example**

```python
from hypium.utils.event_manager import EventManager
# Remove all hooks from the EventManager.EVENT_UI_ACTION_START event
driver.remove_all_hooks(EventManager.EVENT_UI_ACTION_START)
```

### connect

```python
def connect(connector="hdc", **kwargs) -> 'UiDriver'
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Quickly create a driver outside hypium test case classes; inside hypium test case classes, use UiDriver(self.device1) to create the UiDriver
Connect to the first available device by default

**Parameter description**

| Parameter name | Description |
| --- | --- |
| connector | Device connection mode; currently only hdc is supported |
| kwargs | Other configuration parameters; currently supported:<br>device_sn: SN of the device to connect to; uses the first device read by hdc if not specified<br>report_path: directory for driver on-disk logs; defaults to a directory named with the current time under reports/ in the working directory and is created automatically if missing<br>if a directory is specified, logs are saved there and the directory must exist<br>log_level: log level; default info -- currently supports info/debug<br>connector_server: remote device server address in the form (ip, port), used when connecting to a remote hdc server. |

**Return value**

No return value description

**Example**

```python
# Connect to the default device
driver = UiDriver.connect()
# Connect to the specified device
driver = UiDriver.connect(device_sn="xxxxxx")
# Custom on-disk log directory
driver = UiDriver.connect(report_path="tmp")
# Enable debug logging
driver = UiDriver.connect(log_level="debug")
# Connect to the remote device
driver = UiDriver.connect(connector_server=("10.176.11.11", 8710))
# Note: after finishing with the driver, call driver.close to clean up ports and release resources
driver.close()
```

### close

```python
def close()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Close the driver, disconnect from the device, and clean up connection resources.
Call only when the device driver was created via UiDriver.connect and the driver object is no longer used.
If the driver is created inside a Hypium framework test project, no explicit call is needed; release is completed automatically when the task ends.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python

# Connect via UiDriver.connect
driver = UiDriver.connect()
# Call driver to perform the operation
driver.go_home()
# Close it when the driver is no longer used
driver.close()
```

### device_sn

```python
def device_sn()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: property

**Description**

Read the device's sn

### log

```python
def log() -> ILog
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: property

**Description**

Logging module; supports printing logs recorded into the test case report

### get_device_type

```python
def get_device_type() -> str
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Read the device type

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### set_implicit_wait_time

```python
def set_implicit_wait_time(wait_time: float)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Set the timeout for control-operation interfaces to wait when the control has not appeared

**Parameter description**

| Parameter name | Description |
| --- | --- |
| wait_time | Time control-operation interfaces wait when the control has not appeared |

**Return value**

No return value description

**Example**

```python
driver.set_implicit_wait_time(10)
```

### hdc

```python
def hdc(cmd, timeout: float = 60) -> str
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Execute the hdc command

**Parameter description**

| Parameter name | Description |
| --- | --- |
| cmd | The hdc command to run |
| timeout | Timeout in seconds |

**Return value**

The command's echoed output after execution

**Example**

```python
# Run the hdc command list targets
echo = driver.hdc("list targets")
# Run the hdc command hilog; set a 30-second timeout
echo = driver.hdc("hilog", timeout = 30)
```

### shell

```python
def shell(cmd: str, timeout: float = 60) -> str
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Execute a command in the device-side shell

**Parameter description**

| Parameter name | Description |
| --- | --- |
| cmd | The shell command to run |
| timeout | Timeout in seconds |

**Return value**

The command's echoed output after execution

**Example**

```python
# Run the command ls -l in the device shell
echo = driver.shell("ls -l")
# Run the command top in the device shell; set a 10-second timeout
echo = driver.shell("top", timeout=10)
```

### pull_file

```python
def pull_file(device_path: str, local_path: str = None, timeout: int = 60)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Transfer a file from the device to the PC

**Parameter description**

| Parameter name | Description |
| --- | --- |
| device_path | Path where the file is saved on the device |
| local_path | Path where the file is saved on the PC |
| timeout | File pull timeout; default 60 seconds |

**Return value**

No return value description

**Example**

```python
# Pull the file "/data/local/tmp/test.log" from the device and save it as test.log on the PC
driver.pull_file("/data/local/tmp/test.log", "test.log")
```

### push_file

```python
def push_file(local_path: str, device_path: str, timeout: int = 60)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Transfer a file from the PC to the device

**Parameter description**

| Parameter name | Description |
| --- | --- |
| local_path | Path of the file on the PC |
| device_path | Path of the file on the device |
| timeout | File push timeout |

**Return value**

No return value description

**Example**

```python
# Push the file test.hap from the device to the device path "/data/local/tmp/test.hap"
driver.push_file("test.hap", "/data/local/tmp/test.hap")
```

### has_file

```python
def has_file(file_path: str) -> bool
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check whether a file exists on the device at the path file_path

**Parameter description**

| Parameter name | Description |
| --- | --- |
| file_path | Path of the device-side file to check |

**Return value**

No return value description

**Example**

```python
# Query whether the file /data/local/tmp/test_file.txt exists on the device
driver.has_file("/data/local/tmp/test_file.txt")
```

### wait

```python
def wait(wait_time: float)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Wait wait_time seconds

**Parameter description**

| Parameter name | Description |
| --- | --- |
| wait_time | Number of seconds to wait |

**Return value**

No return value description

**Example**

```python
# Wait 5 seconds
driver.wait(5)
```

### start_app

```python
def start_app(package_name: str, page_name: str = None, params: str = "", wait_time: float = 1)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Launch the specified app by bundle name

**Parameter description**

| Parameter name | Description |
| --- | --- |
| package_name | Application bundle name (bundle_name) |
| page_name | In-app page name (ability_name) |
| params | Other command-line arguments passed to aa |
| wait_time | Time to wait for the app to start after sending the launch command |

**Return value**

No return value description

**Example**

```python
# Launch the MainAbility of the app with bundle name com.huawei.hmos.browser
driver.start_app("com.huawei.hmos.browser", "MainAbility")
```

### stop_app

```python
def stop_app(package_name: str, wait_time: float = 0.5)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Stop the specified app

**Parameter description**

| Parameter name | Description |
| --- | --- |
| package_name | Application bundle name |
| wait_time | Delay after stopping the app, in seconds |

**Return value**

No return value description

**Example**

```python
# Stop the app with bundle name com.huawei.hmos.browser
driver.stop_app("com.huawei.hmos.browser")
```

### has_app

```python
def has_app(package_name: str) -> bool
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check whether the app with the specified bundle name is installed

**Parameter description**

| Parameter name | Description |
| --- | --- |
| package_name | Bundle name of the application to check |

**Return value**

No return value description

**Example**

```python
has_app = driver.has_app("com.huawei.hmos.settings")
```

### current_app

```python
def current_app() -> (str, str)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Get the currently running foreground app's information

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

The app bundle name and page name, e.g. ('com.huawei.hmos.settings', 'com.huawei.hmos.settings.MainAbility'),
Returns (None, None) if reading fails

**Example**

```python
package_name, page_name = driver.current_app()
```

### install_app

```python
def install_app(package_path: str, options: str = "", **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Install the app

**Parameter description**

| Parameter name | Description |
| --- | --- |
| package_path | Path where the installation package is stored on the PC |
| options | Extra parameters passed to the install command |

**Return value**

No return value description

**Example**

```python
# Install the package at path test.hap onto the phone
driver.install_app(r"test.hap")
# Replace-install the package at path test.hap onto the phone (add the -r flag for a replacement install)
driver.install_app(r"test.hap", "-r")
```

### uninstall_app

```python
def uninstall_app(package_name: str, **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Uninstall the app

**Parameter description**

| Parameter name | Description |
| --- | --- |
| package_name | Bundle name of the app to uninstall |

**Return value**

No return value description

**Example**

```python
driver.uninstall_app("com.ohos.devicetest")
```

### clear_app_data

```python
def clear_app_data(package_name: str)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Clear the app's data

**Parameter description**

| Parameter name | Description |
| --- | --- |
| package_name | App bundle name, corresponding to the bundle name in OpenHarmony |

**Return value**

No return value description

**Example**

```python
# Clear all data of the app with bundle name com.tencent.mm
driver.clear_app_data("com.tencent.mm")
```

### wake_up_display

```python
def wake_up_display()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Wake the screen

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Wake the screen
driver.wake_up_display()
```

### get_display_rotation

```python
def get_display_rotation() -> DisplayRotation
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Get the current device's display orientation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Get the current device's display orientation
display_rotation = driver.get_display_rotation()
```

### set_display_rotation

```python
def set_display_rotation(rotation: DisplayRotation)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Set the device's display orientation to the specified orientation. Note that some apps do not support rotation; the rotation direction set by this interface in
Has no effect on this type of app

**Parameter description**

| Parameter name | Description |
| --- | --- |
| rotation | Screen rotation direction; values are DisplayRotation enum values. |

**Return value**

No return value description

**Example**

```python
# Rotate 90° clockwise
driver.set_display_rotation(DisplayRotation.ROTATION_90)
# Rotate 180° clockwise
driver.set_display_rotation(DisplayRotation.ROTATION_180)
```

### set_display_rotation_enabled

```python
def set_display_rotation_enabled(enabled: bool)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Enable/disable the device's screen-rotation feature

**Parameter description**

| Parameter name | Description |
| --- | --- |
| enabled | Whether the screen can rotate |

**Return value**

No return value description

**Example**

```python
# Enable or disable the device's auto-rotate.
driver.set_display_rotation_enabled(True)
driver.set_display_rotation_enabled(False)
```

### drag

```python
def drag(start: Union[ISelector, tuple, IUiComponent], end: Union[ISelector, tuple, IUiComponent], area: Union[ISelector, IUiComponent] = None, press_time: float = 1.5, drag_time: float = 1, speed: int = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a drag operation between the specified start and end positions; the start and end can be controls or screen coordinates

**Parameter description**

| Parameter name | Description |
| --- | --- |
| start | Drag start position; supports three types:<br>1. BY control selector<br>2. Control object<br>3. Screen coordinates (specified via tuple, e.g. (100, 200), where 100 is the x coordinate and 200 is the y coordinate,<br>or ratio coordinates relative to the area's length and width, e.g. (0.1, 0.2).) |
| end | Drag end position<br>1. BY control selector<br>2. Control object<br>3. Screen coordinates (specified via tuple, e.g. (100, 200), where 100 is the x coordinate and 200 is the y coordinate,<br>or ratio coordinates relative to the area's length and width, e.g. (0.1, 0.2).) |
| area | Drag operation area; can be the control BY.text("Canvas") or a control object found with find_component.<br>Currently only effective when start or end is a coordinate; after specifying the area, coordinates for start and end are treated as positions relative to the specified area. |
| press_time | Hold time at the start of the drag operation; default 1.5s. This parameter is only supported on device API level >= 20. |
| drag_time | Drag time; default 1s (total drag operation time = press_time + drag_time) |
| speed | Drag speed; when a speed is specified, drag_time has no effect |

**Return value**

No return value description

**Example**

```python
# Drag the control with text "File.txt" onto the control with text "Upload file"
driver.drag(BY.text("File.txt"), BY.text("Upload file"))
# Drag the control with id "start_bar" to position (100, 200); drag duration 2 seconds
driver.drag(BY.key("start_bar"), (100, 200), drag_time=2)

# Perform a drag operation on the control with id "Canvas", dragging from (0.1, 0.5) to (0.9, 0.5) inside the "Canvas" control.
# If the "Canvas" control's top-left corner is at (100, 100) with width 200 and height 50, this operation is equivalent to
# driver.drag((100 + 0.1 * 200, 100 + 0.5 * 50), (100 + 0.9 * 200, 100 + 0.5 * 50))
driver.drag((0.1, 0.5), (0.9, 0.5), area=BY.id("Canvas"))

# Perform a drag operation on the slider, using the slider component's top-left corner as the origin, dragging from (10, 10) to (10, 200) inside the slider area.
# Assume the slider's top-left corner is at (500, 500); this operation is equivalent to driver.drag((500 + 10, 500 + 10), (500 + 10, 500 + 200))
driver.drag((10, 10), (10, 200), area=BY.type("Slider"))
```

### touch

```python
def touch(target: Union[ISelector, IUiComponent, tuple], mode: str = "normal", scroll_target: Union[ISelector, IUiComponent] = None, wait_time: float = 0.1, offset: tuple = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a click operation at the selected control or coordinate position

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | The target to click; can be a control (specified via the By class), screen coordinates (specified via tuple,<br>e.g. (100, 200), where 100 is the x coordinate and 200 is the y coordinate), or a control object found with find_component |
| mode | Click mode; currently supported:<br>"normal" click<br>"long" long press (released after the hold)<br>"double" double click |
| scroll_target | Specifies the scrollable control in which the target control is searched by scrolling. Only effective<br>when target is a `By` object |
| wait_time | Time to wait for a response after clicking; default 0.1s |
| offset | Offset of the click coordinates relative to the target control; e.g. (0.5, 0.5) clicks the target center, (0, 0) the top-left corner, (1, 1) the bottom-right corner<br>Negative values supported; the offset range per direction is [-1, 1] |

**Return value**

No return value description

**Example**

```python
# Click the control with text "hello"
driver.touch(BY.text("hello"))
# Click the position (100, 200)
driver.touch((100, 200))
# Click the position at ratio coordinates (0.8, 0.9)
driver.touch((0.8, 0.9))
# Double-click the Confirm button (control text "Confirm", type "Button")
driver.touch(BY.text("Confirm").type("Button"), mode=UiParam.DOUBLE)
# Swipe on the control of type Scroll to find the control with text "Exit" and click it
driver.touch(BY.text("Exit"), scroll_target=BY.type("Scroll"))
# Long-press the position at ratio coordinates (0.8, 0.9)
driver.touch((0.8, 0.9), mode="long")
```

### find_image

```python
def find_image(image_path_pc: str, mode="sift", **kwargs) -> Rect
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Find the position of the specified image on the screen

**Parameter description**

| Parameter name | Description |
| --- | --- |
| image_path_pc | Path of the template image |
| mode | Image match mode; supports template and sift. Image resolution/rotation changes affect sift mode relatively little, but sift mode struggles with solid-color images and images without lines that lack complex patterns |
| kwargs | Other configuration parameters<br>min_match_point: supported in sift mode; minimum number of matched feature points -- higher means stricter matching; default 16<br>similarity: supported in template mode; minimum image similarity |

**Return value**

The image's rectangular region on the screen; returns None if not found

**Example**

```python
# Find the position of icon.png on the screen
bounds = driver.find_image("icon.png")
# Click the center coordinates of the image
driver.touch(bounds.get_center())
```

### touch_image

```python
def touch_image(image_path_pc: str, mode: str = "normal", similarity: float = 0.95, wait_time: int = 0.1, **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Click the position on the screen whose displayed content matches the image at image_path_pc; note that the template image's resolution must match the target region on the screen,
If the image is scaled or rotated, it will not match the correct position properly.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| image_path_pc | Storage path of the image to click (stored on the PC) |
| mode | Click mode; currently supported:<br>"normal" click<br>"long" long press (released after the hold)<br>"double" double click |
| wait_time | Time to wait for a response after clicking; default 0.1s |
| kwargs | Other configuration parameters<br>min_match_point: minimum number of matched feature points -- higher means stricter matching; default 16 (independent of the similarity parameter; controls image matching with the other algorithm) |

**Return value**

No return value description

**Example**

```python
# Use the image to click the position on the screen whose displayed content matches button.jpeg
driver.touch_image("button.jpeg")
# Double-click the position of the image button.jpeg
driver.touch_image("button.jpeg", mode=UiParam.DOUBLE)
# Long-press the position of the image button.jpeg
driver.touch_image("button.jpeg", mode=UiParam.LONG)
# Click the position of the image button.jpeg; similarity set to 0.8
driver.touch_image("button.jpeg", similarity=0.8)
# Click the position of the image button.jpeg; minimum 16 matched feature points
driver.touch_image("button.jpeg", min_match_point=16)
```

### switch_component_status

```python
def switch_component_status(component: Union[ISelector, IUiComponent], checked: bool)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Toggle the state of a stateful control, e.g. select/deselect a radio button

**Parameter description**

| Parameter name | Description |
| --- | --- |
| component | The target control to operate on |
| checked | Sets the control's check state |

**Return value**

No return value description

**Example**

```python
# Switch the control with id "confirm_checkbox" to the checked state
driver.switch_component_status(BY.key("confirm_checkbox"), checked=True)
# Switch the control with id "confirm_checkbox" to the unchecked state
driver.switch_component_status(BY.key("confirm_checkbox"), checked=False)
```

### press_combination_key

```python
def press_combination_key(key1: Union[KeyCode, int], key2: Union[KeyCode, int], key3: Union[KeyCode, int] = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Press a key combination; 2-key or 3-key combinations supported

**Parameter description**

| Parameter name | Description |
| --- | --- |
| key1 | First key of the combination |
| key2 | Second key of the combination |
| key3 | Third key of the combination (HMOS does not support three-key combinations; the third key has no effect) |

**Return value**

No return value description

**Example**

```python
# Press the volume-down + power key combination
driver.press_combination_key(KeyCode.VOLUME_DOWN, KeyCode.POWER)
# Press ctrl, shift and F at the same time
driver.press_combination_key(KeyCode.CTRL_LEFT, KeyCode.SHIFT_LEFT, KeyCode.F)
```

### press_key

```python
def press_key(key_code: Union[KeyCode, int], key_code2: Union[KeyCode, int] = None, mode="normal")
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Press the specified key (use press_combination_key for key combinations)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| key_code | The key code to press |
| key_code2 | The key code to press |
| mode | Key mode; only supported for a single key press; supports:<br>UiParam.NORMAL default, press once<br>UiParam.LONG long press<br>UiParam.DOUBLE double press |

**Return value**

No return value description

**Example**

```python
# Press the power key
driver.press_key(KeyCode.POWER)
# Long-press the power key
driver.press_key(KeyCode.POWER, mode=UiParam.LONG)
# Press the volume-down key
driver.press_key(KeyCode.VOLUME_DOWN)
```

### press_home

```python
def press_home()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Press the HOME key

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Press the home key
driver.press_home()
```

### go_home

```python
def go_home()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Return to the home screen (the way back does not matter; the most stable method is chosen automatically)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Return to the home screen
driver.go_home()
```

### go_back

```python
def go_back()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Go back one level (the way back to the home screen does not matter; the most stable method is chosen automatically)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Return to the home screen
driver.go_back()
```

### press_power

```python
def press_power()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Press the power key

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Press the power key
driver.press_power()
```

### get_component_bound

```python
def get_component_bound(component: Union[ISelector, IUiComponent]) -> Rect
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Get the bounding rectangle of the specified control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| component | Control selector or control object whose bounds are needed |

**Return value**

Returns the Rect object with the control's bounds; returns None if the control is not found

**Example**

```python
# Get the bounds of the control with text "Button"
bounds = driver.get_component_bound(BY.text("Button"))
# Get the bounds of the control object
component = driver.find_component(BY.text("Button"))
bounds = driver.get_component_bound(component)
```

### press_back

```python
def press_back()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Press the back key

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Press the back key
driver.press_back()
```

### slide

```python
def slide(start: Union[ISelector, tuple], end: Union[ISelector, tuple], area: Union[ISelector, IUiComponent] = None, slide_time: float = DEFAULT_SLIDE_TIME)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a swipe operation between the specified start and end positions; the start and end can be controls or screen coordinates. This interface is for relatively precise swipe operations.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| start | Swipe start position; can be the control BY.text("Slider"), a coordinate such as (100, 200), or a control object found with find_component |
| end | Swipe end position; can be the control BY.text("Max"), a coordinate such as (100, 200), or a control object found with find_component |
| area | Swipe operation area; can be the control BY.text("Canvas"). Currently only effective when start or end is a<br>coordinate; after specifying the area, coordinates for start and end are treated as positions relative to the specified area. |
| slide_time | Total swipe operation time in seconds |

**Return value**

No return value description

**Example**

```python
# Swipe from the control of type Slider to the control with text "Max"
driver.slide(BY.type("Slider"), BY.text("Max"))
# Swipe from coordinates (100, 200) to (300, 400)
driver.slide((100, 200), (300, 400))
# Swipe from coordinates (100, 200) to (300, 400); swipe duration 3 seconds
driver.slide((100, 200), (300, 400), slide_time=3)
# Swipe from (0, 0) to (100, 0) on the control of type Slider
driver.slide((0, 0), (100, 0), area = BY.type("Slider"))
```

### swipe

```python
def swipe(direction: str, distance: int = 60, area: Union[ISelector, IUiComponent] = None, side: str = None, start_point: tuple = None, swipe_time: float = 0.3, speed: int = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a swipe in the specified direction on the screen or within the specified area. This interface is for less precise swipe operations.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| direction | Swipe direction; currently supports:<br>"LEFT" swipe left<br>"RIGHT" swipe right<br>"UP" swipe up<br>"DOWN" swipe down |
| distance | Swipe distance relative to the total swipe area length; range 1-100, meaning 1% to 100% of the area's total length; default 60 |
| area | Swipe area specified via a control |
| side | Swipe position; specifies the approximate position inside the swipe area (screen) where the operation is performed; supports:<br>UiParam.LEFT left area<br>UiParam.RIGHT right area<br>UiParam.TOP top area<br>UiParam.BOTTOM bottom area |
| start_point | Swipe start point; None by default, meaning the swipe starts in the middle of the area. A start point can be passed,<br>supporting ratio coordinates such as (0.5, 0.5). When both side and start_point are passed, |
| swipe_time | Swipe time (s); default 0.3s |
| speed | Swipe speed in pixels/second; when a speed is specified, swipe_time has no effect |

**Return value**

No return value description

**Example**

```python
# Swipe up on the screen, distance 40
driver.swipe(UiParam.UP, distance=40)
# Swipe right on the screen; swipe duration 0.1 seconds
driver.swipe(UiParam.RIGHT, swipe_time=0.1)
# Swipe up starting from ratio coordinates (0.8, 0.8), distance 30
driver.swipe(UiParam.UP, 30, start_point=(0.8, 0.8))
# Swipe down in the left area of the screen, distance 30
driver.swipe(UiParam.DOWN, 30, side=UiParam.LEFT)
# Swipe up in the right area of the screen, distance 30
driver.swipe(UiParam.UP, side=UiParam.RIGHT)
# Swipe up inside the control of type Scroll
driver.swipe(UiParam.UP, area=BY.type("Scroll"))
```

### find_component

```python
def find_component(target: ISelector, scroll_target: ISelector = None) -> IUiComponent
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Find controls by the condition specified in BY; returns the first control object matching the condition

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | Find condition described by a By object |
| scroll_target | Scrolls the scroll_target control to search for target |

**Return value**

Returns the IUiComponent control object; returns None if no control matching the condition is found

**Example**

```python
# Find the first control object of type button
component = driver.find_component(BY.type("button"))
# Get the text of the control object
text = component.getText()
# Scroll on the control of type Scroll to find the control with text "Deny"
component = driver.find_component(BY.text("Deny"), scroll_target=BY.type("Scroll"))
```

### find_all_components

```python
def find_all_components(target: ISelector, index: int = None) -> Union[IUiComponent, List[IUiComponent]]
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Find controls by the condition specified in BY; returns the list of all control objects matching the condition, or the index-th control object in the list

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | Find condition described by a By object |
| index | Defaults to None, meaning the full list of controls is returned; when an integer is passed, the index-th object in the list is returned |

**Return value**

Returns an IUiComponent control object or a list of control objects, e.g. [component1, component2], each
Returns None if no control matching the condition is found

**Example**

```python
# Find all controls of type "button"
components = driver.find_all_components(BY.type("Button"))
# Find the 3rd control matching the condition (index starts at 0)
component = driver.find_all_components(BY.type("Button"), 2)
# Click the control
driver.touch(component)
```

### find_window

```python
def find_window(filter: WindowFilter) -> UiWindow
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Find windows by the specified condition; returns the window object

**Parameter description**

| Parameter name | Description |
| --- | --- |
| filter | Find condition specified with a WindowFilter object |

**Return value**

Returns the UiWindow object if the window is found, otherwise None

**Example**

```python
# Find the window titled Calendar
window = driver.find_window(WindowFilter().title("Calendar"))
# Find the window with bundle name com.huawei.hmos.settings that is in the active state
window = driver.find_window(WindowFilter().bundle_name("com.huawei.hmos.settings").actived(True))
# Find the window in the active state
window = driver.find_window(WindowFilter().actived(True))
# Find the window in the focused state
window = driver.find_window(WindowFilter().focused(True))
```

### get_display_size

```python
def get_display_size() -> (int, int)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Returns the screen resolution

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

(width, height)

**Example**

```python
# Get the screen resolution
width, height = driver.get_display_size()
```

### get_window_size

```python
def get_window_size() -> (int, int)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Get the size of the currently active window

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

(width, height); returns None if there is no active/focused window

**Example**

```python
# Get the size of the currently active window
width, height = driver.get_window_size()
```

### get_current_window

```python
def get_current_window() -> UiWindow
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Returns the window the user is currently operating (the window in the active or focused state)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

Window object; returns None if there is no active or focused window

**Example**

```python
# Get the currently active window object
window = driver.get_current_window()
# Read the app bundle name that owns the window
bundle_name = window.getBundleName()
# Read the window bounds
bounds = window.getBounds()
```

### get_component_property

```python
def get_component_property(component: Union[ISelector, IUiComponent], property_name: str) -> Any
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Get the specified control's property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| component | The control specified by a By object, or an IUiComponent control object |
| property_name | Property name; currently supported:<br>"id", "text", "key", "type", "enabled", "focused", "clickable", "scrollable"<br>"checked", "checkable" |

**Return value**

Specify a property value of the control

**Example**

```python
# Get the checked state of the control of type "checkbox"
checked = driver.get_component_property(BY.type("Toggle"), "checked")
# Get the text property of the control with id "text_container"
text = driver.get_component_property(BY.key("text_container"), "text")
```

### capture_screen

```python
def capture_screen(save_path: str, in_pc: bool = True, area: Union[Rect, ISelector, IUiComponent] = None) -> str
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Take a screenshot via a system command and save it to a specified location on the device or the PC

**Parameter description**

| Parameter name | Description |
| --- | --- |
| save_path | Screenshot save path (directory + file name) |
| in_pc | Whether the save path is a PC-side path; True means PC path, False means device-side path |
| area | Screenshot of a specified area; the area can be specified via a control or a Rect object |

**Return value**

Path where the screenshot file is saved

**Example**

```python
# Take a screenshot and save it to test.jpeg
driver.capture_screen("test.jpeg")
# Capture the region of the control with id "icon" and save it to area.jpeg
driver.capture_screen("area.jpeg", area=BY.key("icon"))
# Capture the screen region (left, right, top, bottom) and save it to area2.jpeg
driver.capture_screen("area2.jpeg", area=Rect(left, right, top, bottom))
```

### take_screenshot

```python
def take_screenshot(mode: str = "key")
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate the user triggering a system screenshot, e.g. pressing volume-down + power

**Parameter description**

| Parameter name | Description |
| --- | --- |
| mode | Method of taking the system screenshot; currently supported:<br>"key" e.g. pressing volume-down + power<br>Implemented by pressing volume-down + power by default |

**Return value**

No return value description

**Example**

```python
# Simulate the user taking a screenshot
driver.take_screenshot()
```

### input_text

```python
def input_text(component: Union[ISelector, IUiComponent, tuple], text: str, mode: InputTextMode = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Input text content into the specified control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| component | The control to input text into; can be an ISelector object,<br>a control object found with find_component,<br>or a coordinate point (x, y) |
| text | The text to input |
| mode | Input mode configuration (requires device API level >= 20); default behavior:<br>1. Text in the specified control is cleared before input by default<br>2. English text shorter than 200 characters is typed character by character; longer than 200 it is pasted from the clipboard in one step<br>3. Chinese text is pasted from the clipboard in one step<br>This parameter can configure:<br>1. Appending input: InputTextMode().addition(True)<br>2. Whether to use direct clipboard input or character-by-character input regardless of text length: InputTextMode().paste(True) |

**Return value**

No return value description

**Example**

```python
# Input the text "hello world" into the control of type "TextInput"
driver.input_text(BY.type("TextInput"), "hello world")
# In the control of type "TextInput", use the clipboard to input the text "hello world" in one go
driver.input_text(BY.type("TextInput"), "hello world", mode=InputTextMode().paste(True))
# In the control of type "TextInput", use the clipboard to append the text "hello world" in one go
driver.input_text(BY.type("TextInput"), "hello world", mode=InputTextMode().paste(True).addition(True))
```

### clear_text

```python
def clear_text(component: Union[ISelector, IUiComponent])
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Clear the text content of the specified control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| component | The control whose text is to be cleared |

**Return value**

No return value description

**Example**

```python
# Clear the content of the control of type "InputText"
driver.clear_text(BY.type("InputText"))
```

### move_cursor

```python
def move_cursor(direction: str, times: int = 1)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Move the cursor position in the input field

**Parameter description**

| Parameter name | Description |
| --- | --- |
| direction | Cursor movement direction; supports:<br>UiParam.LEFT move left<br>UiParam.RIGHT move right<br>UiParam.UP move up<br>UiParam.DOWN move down<br>UiParam.END move to end of text<br>UiParam.BEGIN move to start of text |
| times | Number of cursor movements |

**Return value**

No return value description

**Example**

```python
# No example
```

### wait_for_idle

```python
def wait_for_idle(idle_time: float = DEFAULT_IDLE_TIME, timeout: float = DEFAULT_TIMEOUT)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Wait for the control to become idle

**Parameter description**

| Parameter name | Description |
| --- | --- |
| idle_time | Duration the UI stays idle; the function returns when the idle time >= idle_time |
| timeout | Wait timeout; if the UI idle time still does not satisfy the condition after timeout seconds, the function returns |

**Return value**

No return value description

**Example**

```python
# Wait for the UI to become idle (stable)
driver.wait_for_idle()
# Wait for the UI to become idle (stable); idle time 0.1 seconds; maximum wait (timeout) 10 seconds
driver.wait_for_idle(idle_time=0.1, timeout=10)
```

### wait_for_component

```python
def wait_for_component(by: ISelector, timeout: float = DEFAULT_TIMEOUT) -> IUiComponent
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Wait for the target control to appear; returns the control object if it appears

**Parameter description**

| Parameter name | Description |
| --- | --- |
| by | The control to wait for, specified via the By class |
| timeout | Wait timeout in seconds |

**Return value**

Returns the IUiComponent control object if the control appears before the timeout, otherwise None

**Example**

```python
# Wait for the control with id "confirm_button" to appear; timeout 10 seconds
driver.wait_for_component(BY.key("confirm_button"), timeout=10)
# Wait for the control with id "confirm_button" to appear
driver.wait_for_component(BY.key("confirm_button"))
```

### wait_for_component_disappear

```python
def wait_for_component_disappear(by: ISelector, timeout: float = DEFAULT_TIMEOUT)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Wait for the control to disappear

**Parameter description**

| Parameter name | Description |
| --- | --- |
| by | The control to wait for disappearing, specified via the By class |
| timeout | Wait timeout in seconds |

**Return value**

None means the control disappeared; otherwise returns the IUiComponent control object, meaning the control had not disappeared by the wait timeout

**Example**

```python
# Wait for the control with id "confirm_button" to disappear; timeout 10 seconds
driver.wait_for_component_disappear(BY.key("confirm_button"), timeout=10)
```

### to_abs_pos

```python
def to_abs_pos(x: float, y: float) -> (int, int)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Convert ratio coordinates to absolute coordinates using the screen resolution

**Parameter description**

| Parameter name | Description |
| --- | --- |
| x | Relative x coordinate; range 0-1 |
| y | Relative y coordinate; range 0-1 |

**Return value**

The absolute coordinates corresponding to the ratio coordinates

**Example**

```python
# Convert ratio coordinates (0.1, 0.8) to absolute coordinates on the screen
abs_pos = driver.to_abs_pos(0.1, 0.8)
```

### pinch_in

```python
def pinch_in(area: Union[ISelector, IUiComponent, Rect], scale: float = 0.4, direction: str = "diagonal", **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Pinch to zoom out on the control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| area | The area where the gesture is performed |
| scale | Zoom ratio, [0, 1]; the smaller the value, the longer the pinch distance and the more it zooms out |
| direction | Pinch-zoom direction; supports<br>"diagonal" diagonal swipe<br>"horizontal" horizontal swipe |
| kwargs | Other optional swipe configuration parameters<br>dead_zone_ratio: proportion of the control's length/width near the border where pinch operations are not actionable; default 0.2, adjustable range (0, 0.5) |

**Return value**

No return value description

**Example**

```python
# Perform a two-finger pinch-to-zoom-out operation on the control of type Image
driver.pinch_in(BY.type("Image"))
# Perform a two-finger pinch-to-zoom-out on the control of type Image; set the pinch to the horizontal direction
driver.pinch_in(BY.type("Image"), direction="horizontal")
```

### pinch_out

```python
def pinch_out(area: Union[ISelector, IUiComponent, Rect], scale: float = 1.6, direction: str = "diagonal", **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Pinch to zoom in on the control with two fingers

**Parameter description**

| Parameter name | Description |
| --- | --- |
| area | The area where the gesture is performed |
| scale | Zoom ratio, range 1-2; the larger the value, the longer the pinch distance and the more it zooms in |
| direction | Pinch-zoom direction; supports<br>"diagonal" diagonal swipe<br>"horizontal" horizontal swipe |
| kwargs | Other optional swipe configuration parameters<br>dead_zone_ratio: proportion of the control's length/width near the border where pinch operations are not actionable; default 0.2, adjustable range (0, 0.5) |

**Return value**

No return value description

**Example**

```python
# Perform a two-finger pinch-to-zoom-in operation on the control of type Image
driver.pinch_out(BY.type("Image"))
# Perform a two-finger pinch-to-zoom-out on the control of type Image; set the pinch to the horizontal direction
driver.pinch_out(BY.type("Image"), direction="horizontal")
```

### fling

```python
def fling(direction: str, distance: int = 50, area: Union[ISelector, IUiComponent] = None, speed: str = "fast")
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a fling operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| direction | Swipe direction; currently supports:<br>"LEFT" swipe left<br>"RIGHT" swipe right<br>"UP" swipe up<br>"DOWN" swipe down |
| distance | Swipe distance relative to the total swipe area length; range 1-100, meaning 1% to 100% of the area's total length; default 60 |
| area | Swipe area specified via a control |
| speed | Swipe speed; currently three levels supported:<br>UiParam.FAST fast<br>UiParam.NORMAL normal speed<br>UiParam.SLOW slow |

**Return value**

No return value description

**Example**

```python
# Fling upward
driver.fling(UiParam.UP)
# Fling downward slowly
driver.fling(UiParam.DOWN, speed=UiParam.SLOW)
```

### inject_gesture

```python
def inject_gesture(gesture: Gesture, speed: int = 2000)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a custom swipe gesture operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| gesture | Gesture object describing the gesture operation |
| speed | Default operation speed; used when a step of the Gesture object has no duration specified |

**Return value**

No return value description

**Example**

```python
from hypium import Gesture
# Create a gesture object
gesture = Gesture()
# Get the position of the "Calculator" control
pos = driver.findComponent(BY.text("Calculator")).getBoundsCenter()
# Get the screen size
size = driver.getDisplaySize()
# Start position; long-press for 2 seconds
gesture.start(pos.to_tuple(), 2)
# Move to the screen edge
gesture.move_to(Point(size.X - 20, int(size.Y / 2)).to_tuple())
# Stay for 2 seconds
gesture.pause(2)
# Move to the position (360, 500)
gesture.move_to(Point(360, 500).to_tuple())
# End after staying for 2 seconds
gesture.pause(2)
# Execute the operation described by the gesture object
driver.inject_gesture(gesture)
```

### mouse_double_click

```python
def mouse_double_click(pos: Union[tuple, IUiComponent, ISelector], button_id: MouseButton = MouseButton.MOUSE_BUTTON_LEFT)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Mouse double-click

**Parameter description**

| Parameter name | Description |
| --- | --- |
| pos | Position to click, e.g. (100, 200) |
| button_id | The mouse button to click |

**Return value**

No return value description

**Example**

```python
# Double-click the position (100, 200) with the left mouse button
driver.mouse_double_click((100, 200), MouseButton.MOUSE_BUTTON_LEFT)
# Double-click with the right mouse button on the text "Confirm"
driver.mouse_double_click(BY.text("Confirm"), MouseButton.MOUSE_BUTTON_RIGHT)
```

### mouse_long_click

```python
def mouse_long_click(pos: Union[tuple, IUiComponent, ISelector], button_id: MouseButton = MouseButton.MOUSE_BUTTON_LEFT, press_time: float = 1.5)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Mouse long-press (not effective in rk board testing)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| pos | Position to long-press, e.g. (100, 200) |
| button_id | The mouse button to click |
| press_time | Long-press time |

**Return value**

No return value description

**Example**

```python
# Long-press the position (100, 200) with the left mouse button
driver.mouse_long_click((100, 200), MouseButton.MOUSE_BUTTON_LEFT)
# Right-click long-press the control with text "Confirm"
driver.mouse_long_click(BY.text("Confirm"), MouseButton.MOUSE_BUTTON_RIGHT)
# Right-click long-press the position at ratio coordinates (0.8, 0.5)
driver.mouse_long_click((0.8, 0.5), MouseButton.MOUSE_BUTTON_RIGHT)
```

### mouse_click

```python
def mouse_click(pos: Union[tuple, IUiComponent, ISelector], button_id: MouseButton = MouseButton.MOUSE_BUTTON_LEFT, key1: Union[KeyCode, int] = None, key2: Union[KeyCode, int] = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Mouse click; supports key+mouse combination operations

**Parameter description**

| Parameter name | Description |
| --- | --- |
| pos | Position to click; supports a position, an IUiComponent object, or a By, e.g. (100, 200), BY.text("Confirm") |
| button_id | The mouse button to click |
| key1 | The first keyboard key pressed in the combination |
| key2 | The second keyboard key pressed in the combination |

**Return value**

No return value description

**Example**

```python
# Click the position (100, 200) with the left mouse button
driver.mouse_long_click((100, 200), MouseButton.MOUSE_BUTTON_LEFT)
# Right-click the control with text "Confirm"
driver.mouse_long_click(BY.text("Confirm"), MouseButton.MOUSE_BUTTON_RIGHT)
# Right-click the position at ratio coordinates (0.8, 0.5)
driver.mouse_long_click((0.8, 0.5), MouseButton.MOUSE_BUTTON_RIGHT)
```

### mouse_scroll

```python
def mouse_scroll(pos: Union[tuple, IUiComponent, ISelector], scroll_direction: str, scroll_steps: int, key1: int = None, key2: int = None, **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Mouse scroll; supports key+mouse combination operations

**Parameter description**

| Parameter name | Description |
| --- | --- |
| pos | Position to scroll to, e.g. (100, 200) |
| scroll_direction | Scroll direction<br>"up" scroll up<br>"down" scroll down |
| scroll_steps | Number of mouse-wheel notches to scroll |
| key1 | The first keyboard key pressed in the combination |
| key2 | The second keyboard key pressed in the combination |

**Return value**

No return value description

**Example**

```python
# Scroll the mouse wheel down 10 notches at position (100, 200)
driver.mouse_scroll((100, 200), UiParam.DOWN, scroll_steps=10)
# Scroll the mouse wheel up 10 notches over the control of type Scroll
driver.mouse_scroll(BY.type("Scroll"), UiParam.UP, scroll_steps=10)
# Hold ctrl; scroll the mouse wheel up 10 notches over the control of type Scroll
driver.mouse_scroll(BY.type("Scroll"), UiParam.UP, scroll_steps=10, key1=KeyCode.CTRL_LEFT)
# Hold ctrl and shift; scroll the mouse wheel up 10 notches over the control of type Scroll
driver.mouse_scroll(BY.type("Scroll"), UiParam.UP, scroll_steps=10, key1=KeyCode.CTRL_LEFT,
key2=KeyCode.SHIFT_LEFT)
```

### mouse_move_to

```python
def mouse_move_to(pos: Union[tuple, IUiComponent, ISelector])
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Move the mouse pointer to the specified position

**Parameter description**

| Parameter name | Description |
| --- | --- |
| pos | Mouse pointer position, e.g. (100, 200) |

**Return value**

No return value description

**Example**

```python
# Move the mouse to position (100, 200)
driver.mouse_move_to((100, 200))
# Move the mouse to the control with text "View"
driver.mouse_move_to(BY.text("View"))
# Move the mouse to ratio coordinates (0.8, 0.5)
driver.mouse_long_click((0.8, 0.5))
```

### mouse_move

```python
def mouse_move(start: Union[tuple, IUiComponent, ISelector], end: Union[tuple, IUiComponent, ISelector], speed: int = 3000)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Move the mouse pointer from the previous start position to the end position, simulating the movement trajectory and speed

**Parameter description**

| Parameter name | Description |
| --- | --- |
| start | Start position; supports coordinates and controls |
| end | End position; supports coordinates and controls |
| speed | Mouse movement speed in pixels/second |

**Return value**

No return value description

**Example**

```python
# Move the mouse from control 1 to control 2
driver.mouse_move(BY.text("Control 1"), BY.text("Control 2"))
```

### mouse_drag

```python
def mouse_drag(start: Union[tuple, IUiComponent, ISelector], end: Union[tuple, IUiComponent, ISelector], speed: int = 3000)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a drag operation with the mouse (hold the Left button while moving)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| start | Start position; supports coordinates and controls |
| end | End position; supports coordinates and controls |
| speed | Mouse movement speed in pixels/second |

**Return value**

No return value description

**Example**

```python
# Drag the mouse from control 1 to control 2
driver.mouse_drag(BY.text("Control 1"), BY.text("Control 2"))
```

### swipe_to_home

```python
def swipe_to_home(times: int = 1)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Swipe up from the bottom of the screen to return to the home screen

**Parameter description**

| Parameter name | Description |
| --- | --- |
| times | Number of upward swipes; default 1 -- some scenarios require two swipes to return to the home screen |

**Return value**

No return value description

**Example**

```python
# Swipe up to return to the home screen
driver.swipe_to_home()
# Swipe up twice in a row to return to the home screen
driver.swipe_to_home(times=2)
```

### swipe_to_back

```python
def swipe_to_back(side=UiParam.RIGHT, times: int = 1, height: float = 0.5)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Swipe from the right edge of the screen to go back

**Parameter description**

| Parameter name | Description |
| --- | --- |
| side | Position to swipe; "RIGHT" means swiping back from the right edge, "LEFT" from the left edge |
| times | Number of upward swipes; default 1 -- some scenarios require two swipes to return to the home screen |
| height | Relative height on the Y axis of the screen for the swipe position (measured from the top of the screen) |

**Return value**

No return value description

**Example**

```python
# Side-swipe to go back
driver.swipe_to_back()
# Side-swipe twice to go back
driver.swipe_to_back(times=2)
# Set the side-swipe position's height ratio to 80% of the screen height, i.e. side-swipe back from near the bottom of the screen
driver.swipe_to_back(height=0.8)
```

### swipe_to_recent_task

```python
def swipe_to_recent_task()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Swipe up from the bottom of the screen and pause to open the recents screen

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Swipe up, pause, and enter the recents screen
driver.swipe_to_recent_task()
```

### check_current_window

```python
def check_current_window(title: str = None, bundle_name: str = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check whether the current active window's properties match expectations

**Parameter description**

| Parameter name | Description |
| --- | --- |
| title | Expected window title; None means no check |
| bundle_name | Expected app bundle name of the window; None means no check |

**Return value**

No return value description

**Example**

```python
# Check that the title of the current active window is "MeeTime"
driver.check_current_window(title="MeeTime")
# Check that the app bundle name of the current active window is "com.huawei.hmos.settings"
driver.check_current_window(bundle_name="com.huawei.hmos.settings")
```

### check_window

```python
def check_window(window: WindowFilter, title: str = None, bundle_name: str = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check whether the specified window's properties match expectations

**Parameter description**

| Parameter name | Description |
| --- | --- |
| title | Expected window title; None means no check |
| bundle_name | Expected app bundle name of the window; None means no check |

**Return value**

No return value description

**Example**

```python
# Check that the bundle name of the currently focused window is com.huawei.hmos.settings
driver.check_window(WindowFilter().focused(True), bundle_name="com.huawei.hmos.settings")
```

### check_component_exist

```python
def check_component_exist(component: ISelector, expect_exist: bool = True, wait_time: int = 0, scroll_target: Union[ISelector, IUiComponent] = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check whether the specified UI control exists

**Parameter description**

| Parameter name | Description |
| --- | --- |
| component | The UI control to check, specified with a By object |
| expect_exist | Whether the control is expected to exist; True means expected to exist, False means expected not to exist |
| wait_time | Time to wait for the control to appear during the check |
| scroll_target | The control swiped when searching for the target control with vertical swipes; None by default, meaning no swipe search |

**Return value**

No return value description

**Example**

```python
# Check that a control of type Button exists
driver.check_component_exist(BY.type("Button"))
# Check that a control of type Button exists; if not, wait up to 5 seconds
driver.check_component_exist(BY.type("Button"), wait_time=5)
# Scroll on the control of type Scroll and check that the control with text "hello" exists
driver.check_component_exist(BY.text("hello"), scroll_target=BY.type("Scroll"))
# Check that no control with text "Confirm" exists
driver.check_component_exist(BY.text("Confirm"), expect_exist=False)
```

### check_component

```python
def check_component(component: Union[ISelector, IUiComponent], expected_equal: bool = True, **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check whether the control's properties match expectations

**Parameter description**

| Parameter name | Description |
| --- | --- |
| component | The control to check; supports By or IUiComponent objects |
| expected_equal | Whether the expected and actual values are equal; True means expected equal, False means expected not equal |
| kwargs | Specify expected control property values; currently supported:<br>"id", "text", "key", "type", "enabled", "focused", "clickable", "scrollable"<br>"checked", "checkable" |

**Return value**

No return value description

**Example**

```python
# Check that the checked property of the control with id xxx is True
driver.check_component(BY.key("xxx"), checked=True)
# Check that the enabled property of the button with id check_button is True
driver.check_component(BY.key("checked_button"), enabled=True)
# Check that the text content of the control with id container is "Checking"
driver.check_component(BY.key("container"), text="Checking")
# Check that the text content of the control with id container is not empty
driver.check_component(BY.key("container"), text="", expect_equal=False)
```

### check_window_exist

```python
def check_window_exist(window: WindowFilter, expect_exist: bool = True)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check whether the specified window exists

**Parameter description**

| Parameter name | Description |
| --- | --- |
| window | Window selector to check |
| expect_exist | Whether the window is expected to exist; True means expected to exist, False means expected not to exist |

**Return value**

No return value description

**Example**

```python
# Check that a window with bundle name com.huawei.hmos.settings exists
driver.check_window_exist(WindowFilter().bundle_name("com.huawei.hmos.settings"))
# Check that no window titled "MeeTime" exists
driver.check_window_exist(WindowFilter().title("MeeTime"), expect_exist=False)
# Check that a window with bundle name com.huawei.hmos.settings and title Settings exists
driver.check_window_exist(WindowFilter().title("Settings").bundle_name("com.huawei.hmos.settings"))
```

### check_image_exist

```python
def check_image_exist(image_path_pc: str, expect_exist: bool = True, similarity: float = 0.95, timeout: int = 3, mode="template", **kwargs)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Uses an image template-matching algorithm to detect whether the specified image appears in the current screenshot; the template image's resolution must match that of the target image in the screenshot
resolution matches, otherwise the target image cannot be detected reliably

**Parameter description**

| Parameter name | Description |
| --- | --- |
| image_path_pc | Path of the image to check (stored on the PC) |
| expect_exist | Whether the image is expected to exist on the device screen; True means expected to exist, False means expected not to exist |
| similarity | Similarity used by the image matching algorithm when comparing images; range 0-1 |
| timeout | Total check time; a screenshot is taken every second to check whether the specified image exists -- timeout determines the number of checks |
| mode | Image match mode; supports template and sift. Image resolution/rotation changes affect sift mode relatively little, but sift mode struggles with solid-color images and images without lines that lack complex patterns |
| kwargs | Other configuration parameters<br>min_match_point: minimum number of matched feature points -- higher means stricter matching; default 16; only effective in sift mode |

**Return value**

No return value description

**Example**

```python
# Check that the image exists
driver.check_image_exist("test.jpeg")
# Check that the image does not exist
driver.check_image_exist("test.jpeg", expect_exist=False)
# Check that the image exists; required image similarity 95%; repeat the check for 5 seconds
driver.check_image_exist("test.jpeg", timeout=5, similarity=0.95)
# Check that the image does not exist; repeat the check for 5 seconds
driver.check_image_exist("test.jpeg", timeout=5, expect_exist=False)
# Check that the image exists using the SIFT algorithm; set the minimum number of matched feature points to 16
driver.check_image_exist("test.jpeg", mode="sift", min_match_point=16)
```

### start_listen_toast

```python
def start_listen_toast()
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Start a new toast listener; use together with get_latest_toast
(This operation clears the previously recorded toast messages, ensuring get_latest_toast returns toast messages produced after this listen_toast call)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Start toast listening
driver.start_listen_toast()
# Perform the operation
driver.touch(BY.text("Send"))
# Return the latest toast message since listening started; if there is none, wait up to 5 seconds for a new toast and return its text
text_in_toast = driver.get_latest_toast(time_out=5)
# Assert that text_in_toast equals "Send succeeded"
host.check_equal(text_in_toast, "Send succeeded")
```

### get_latest_toast

```python
def get_latest_toast(timeout: float = 3) -> str
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Read the content of the latest toast message within the recent period

**Parameter description**

| Parameter name | Description |
| --- | --- |
| timeout | Maximum time to wait for a matching toast to appear, in seconds |

**Return value**

The text content of the toast message; returns an empty string "" if there is no matching toast message

**Example**

```python

# Start toast listening
driver.start_listen_toast()
# Perform the operation
driver.touch(BY.text("Send"))
# Return the latest toast message since listening started; if there is none, wait up to 5 seconds for a new toast and return its text
text_in_toast = driver.get_latest_toast(timeout=5)
# Check that text_in_toast equals "Send succeeded"
host.check_equal(text_in_toast, "Send succeeded")
```

### check_toast

```python
def check_toast(expect_text: str, fuzzy: str = 'equal', timeout: int = 3)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Check the content of the latest toast message

**Parameter description**

| Parameter name | Description |
| --- | --- |
| expect_text | Expected toast text content |
| fuzzy | Fuzzy match mode<br>"equal": exact match<br>"starts_with" matches the beginning<br>"ends_with" matches the end<br>"contains" matches containment (the actual toast message contains the expected text) |
| timeout | Maximum time to wait for a matching toast to appear, in seconds |

**Return value**

No return value description

**Example**

```python

# Start toast listening
driver.start_listen_toast()
# Perform the operation
driver.touch(BY.text("Send"))
# Check the toast
driver.check_toast("Send succeeded")
```

### start_listen_ui_event

```python
def start_listen_ui_event(event_type: str)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Start listening for UI events
(This operation clears the previously recorded toast messages, ensuring get_latest_ui_event returns the latest UI events produced after listening started)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| event_type | UI event type; currently supported:<br>toastShow toast message appeared<br>dialogShow dialog appeared |

**Return value**

No return value description

**Example**

```python
# Start toast message event listening
driver.start_listen_ui_event("toastShow")
# Start listening for dialog-show events
driver.start_listen_ui_event("dialogShow")
```

### get_latest_ui_event

```python
def get_latest_ui_event(timeout: float = 3) -> dict
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Read the latest UI event that appeared after listening for UI events started

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

UI event info, e.g.:
dialogShow event {"bundleName":"com.uitestScene.acts","text":"dialogShow","type":"AlertDialog"}
toastShow event {"bundleName":"com.uitestScene.acts","text":"toastShow","type":"Toast"}
Returns None if there are no events

**Example**

```python
# Start listening for dialog-show (dialogShow) events
driver.start_listen_ui_event("dialogShow")
# Tap "Send"
driver.touch(BY.text("Send"))
# Read UI events; if there are none, wait up to 5 seconds for one to appear; return the UI event info
ui_event = driver.get_latest_ui_event(timeout=5)
```

### inject_multi_finger_gesture

```python
def inject_multi_finger_gesture(gestures: List[Gesture], speed: int = 2000)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Inject a multi-finger gesture operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| gestures | List of Gesture objects representing single-finger gestures; each Gesture object describes one finger's movement trajectory.<br>Note: if the gestures have different durations, the shorter one stays at its end position and its finger is lifted only after all gestures complete. |
| speed | Used to compute the duration when a Gesture object's step has no execution time; in pixels/second |

**Return value**

No return value description

**Example**

```python
# Import the Gesture object
from hypium import Gesture
# Create the gesture for finger 1, moving from (0.4, 0.4) to (0.2, 0.2)
gesture1 = Gesture().start((0.4, 0.4)).move_to((0.2, 0.2), interval=1)
# Create the gesture for finger 2, moving from (0.6, 0.6) to (0.8, 0.8)
gesture2 = Gesture().start((0.6, 0.6)).move_to((0.8, 0.8), interval=1)
# Inject a multi-finger operation
driver.inject_multi_finger_gesture((gesture1, gesture2))
```

### two_finger_swipe

```python
def two_finger_swipe(start1: tuple, end1: tuple, start2: tuple, end2: tuple, duration: float = 0.5, area: Rect = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a two-finger swipe operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| start1 | Start coordinate of finger 1 |
| end1 | Start coordinate of finger 1 |
| start2 | Start coordinate of finger 2 |
| end2 | End coordinate of finger 2 |
| duration | Swipe operation duration |
| area | Swipe operation area; effective when the start/end coordinates are ratios like (0.1, 0.2); defaults to the full screen |

**Return value**

No return value description

**Example**

```python
# Perform a two-finger swipe: finger 1 from (0.4, 0.4) to (0.2, 0.2), finger 2 from (0.6, 0.6) to (0.8, 0.8)
driver.two_finger_swipe((0.4, 0.4), (0.2, 0.2), (0.6, 0.6), (0.8, 0.8))
# Perform a two-finger swipe: finger 1 from (0.4, 0.4) to (0.2, 0.2), finger 2 from (0.6, 0.6) to (0.8, 0.8); duration 3 seconds
driver.two_finger_swipe((0.4, 0.4), (0.2, 0.2), (0.6, 0.6), (0.8, 0.8), duration=3)
# Find controls of type Image
comp = driver.find_component(BY.type("Image"))
# Perform a two-finger swipe inside the specified control area (start/end coordinates are ratios within the control area)
driver.two_finger_swipe((0.4, 0.4), (0.1, 0.1), (0.6, 0.6), (0.9, 0.9), area=comp.getBounds())
```

### multi_finger_touch

```python
def multi_finger_touch(points: List[tuple], duration: float = 0.1, area: Rect = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a multi-finger tap operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| points | List of coordinate positions to click; each coordinate corresponds to one finger, e.g. [(0.1, 0.2), (0.3, 0.4)]; up to 4-finger clicks supported |
| duration | Press/release time, enabling multi-finger long-press; in seconds |
| area | Click operation area; effective when the start/end coordinates are ratios like (0.1, 0.2); defaults to the full screen |

**Return value**

No return value description

**Example**

```python
# Perform a multi-finger tap, pressing the screen positions (0.1, 0.2) and (0.3, 0.4) at the same time
driver.multi_finger_touch([(0.1， 0.2), (0.3, 0.4)])
# Perform a multi-finger tap; set the press duration to 1 second
driver.multi_finger_touch([(0.1， 0.2), (0.3, 0.4)], duration=2)
# Find controls of type Image
comp = driver.find_component(BY.type("Image"))
# Perform a multi-finger tap inside the specified control area (tap coordinates are ratios within the control area)
driver.multi_finger_touch([(0.5, 0.5), (0.6, 0.6)], area=comp.getBounds())
```

### pen_click

```python
def pen_click(target: Union[ISelector, IUiComponent, tuple], offset: tuple = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a stylus click

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | Click target |
| offset | Offset of the click coordinates within the operation target |

**Return value**

No return value description

**Example**

```python
# Stylus click the Bluetooth control
driver.pen_click(BY.text("Bluetooth"))
# Stylus click the top-left corner of the Bluetooth control (offset 0, 0)
driver.pen_click(BY.text("Bluetooth"), offset=(0, 0))
# Stylus click the Bluetooth control at offset (0.8, 0.8)
driver.pen_click(BY.text("Bluetooth"), offset=(0.8, 0.8))
# Stylus click directly above the Bluetooth control, at a distance of 80% of the control's height (0.5, -0.8)
driver.pen_click(BY.text("Bluetooth"), offset=(0.5, -0.8))
```

### pen_double_click

```python
def pen_double_click(target: Union[ISelector, IUiComponent, tuple], offset: tuple = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a stylus double-click

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | Click target |
| offset | Offset of the click coordinates within the operation target |

**Return value**

No return value description

**Example**

```python
# Stylus double-click the Bluetooth control
driver.pen_double_click(BY.text("Bluetooth"))
# Stylus double-click the top-left corner of the Bluetooth control (offset 0, 0)
driver.pen_double_click(BY.text("Bluetooth"), offset=(0, 0))
# Stylus double-click the Bluetooth control at offset (0.8, 0.8)
driver.pen_double_click(BY.text("Bluetooth"), offset=(0.8, 0.8))
```

### pen_long_click

```python
def pen_long_click(target: Union[ISelector, IUiComponent, tuple], offset: tuple = None, pressure: float = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a stylus long-press

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | Click target |
| offset | Offset of the click coordinates within the operation target |
| pressure | Stylus pressure, range [0, 1] |

**Return value**

No return value description

**Example**

```python
# Stylus long-press the Bluetooth control
driver.pen_long_click(BY.text("Bluetooth"))
# Stylus long-press the top-left corner of the Bluetooth control (offset 0, 0)
driver.pen_long_click(BY.text("Bluetooth"), offset=(0, 0))
# Stylus long-press the Bluetooth control at offset (0.8, 0.8)
driver.pen_long_click(BY.text("Bluetooth"), offset=(0.8, 0.8))
```

### pen_swipe

```python
def pen_swipe(direction: str, distance: int = 60, start_point: tuple = None, area: Union[ISelector, IUiComponent, Rect] = None, pressure: float = None, duration: float = DEFAULT_SLIDE_TIME, speed: int = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a stylus swipe in the specified direction on the screen or within the specified area. This interface is for less precise stylus swipe operations.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| direction | Swipe direction; currently supports:<br>"LEFT" swipe left<br>"RIGHT" swipe right<br>"UP" swipe up<br>"DOWN" swipe down |
| distance | Swipe distance relative to the total swipe area length; range 1-100, meaning 1% to 100% of the area's total length; default 60 |
| area | Swipe area specified via a control |
| start_point | Swipe start point; None by default, meaning the swipe starts in the middle of the area. A start point can be passed,<br>supporting ratio coordinates such as (0.5, 0.5). |
| pressure | Stylus pressure, range [0, 1] |
| duration | Swipe duration in seconds, default 0.3s; when both duration and speed are specified, only speed takes effect |
| speed | Swipe speed in px/s; when both duration and speed are specified, only speed takes effect |

**Return value**

No return value description

**Example**

```python
# Swipe up on the screen, distance 40
driver.pen_swipe(UiParam.UP, distance=40)
# Swipe right on the screen; swipe duration 0.1 seconds
driver.pen_swipe(UiParam.RIGHT, duration=0.1)
# Swipe up starting from ratio coordinates (0.8, 0.8), distance 30
driver.pen_swipe(UiParam.UP, 30, start_point=(0.8, 0.8))
# Swipe inside the control of type Scroll
driver.pen_swipe(UiParam.UP, area=BY.type("Scroll"))
# Swipe up in the specified area at speed 3000 px/s
driver.pen_swipe(UiParam.UP, area=BY.type("Scroll"), speed=3000)
```

### pen_slide

```python
def pen_slide(start: Union[ISelector, IUiComponent, tuple], end: Union[ISelector, IUiComponent, tuple], area: Union[ISelector, IUiComponent, Rect] = None, pressure: float = None, duration: float = DEFAULT_SLIDE_TIME, speed: int = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a stylus swipe operation between the specified start and end positions; the start and end can be controls or screen coordinates. This interface is for relatively precise stylus swipe operations.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| start | Swipe start position; can be the control BY.text("Slider"), a coordinate such as (100, 200), or a control object found with find_component |
| end | Swipe end position; can be the control BY.text("Max"), a coordinate such as (100, 200), or a control object found with find_component |
| area | Swipe operation area; can be the control BY.text("Canvas"). Currently only effective when start or end is a<br>coordinate; after specifying the area, coordinates for start and end are treated as positions relative to the specified area. |
| pressure | Stylus pressure, range [0, 1] |
| duration | Swipe duration in seconds, default 0.3s; when both duration and speed are specified, only speed takes effect |
| speed | Swipe speed; when both duration and speed are specified, only speed takes effect |

**Return value**

No return value description

**Example**

```python
# Swipe from the control of type Slider to the control with text "Max"
driver.pen_slide(BY.type("Slider"), BY.text("Max"))
# Swipe from coordinates (100, 200) to (300, 400)
driver.pen_slide((100, 200), (300, 400))
# Swipe from coordinates (100, 200) to (300, 400); swipe duration 1 second
driver.pen_slide((100, 200), (300, 400), duration=1)
# Swipe from (0, 0) to (100, 0) on the control of type Slider
driver.pen_slide((0, 0), (100, 0), area = BY.type("Slider))
```

### pen_drag

```python
def pen_drag(start: Union[ISelector, IUiComponent, tuple], end: Union[ISelector, IUiComponent, tuple], area: Union[ISelector, IUiComponent, Rect] = None, pressure: float = None, press_time: float = 1.5, duration: float = 1, speed: int = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a stylus drag operation between the specified start and end positions; the start and end can be controls or screen coordinates

**Parameter description**

| Parameter name | Description |
| --- | --- |
| start | Drag start position; can be the control BY.text("Slider"), a coordinate such as (100, 200), or a control object found with find_component |
| end | Drag end position; can be the control BY.text("Max"), a coordinate such as (100, 200), or a control object found with find_component |
| area | Drag operation area; can be the control BY.text("Canvas") or a control object found with find_component.<br>Currently only effective when start or end is a coordinate; after specifying the area, coordinates for start and end are treated as positions relative to the specified area. |
| pressure | Stylus pressure, range [0, 1] |
| press_time | Hold time at the start of the drag operation; default 1.5 seconds |
| duration | Swipe duration within the drag operation, in seconds, default 1s; when both duration and speed are specified, only speed takes effect |
| speed | Swipe speed during the drag; when both duration and speed are specified, only speed takes effect |

**Return value**

No return value description

**Example**

```python
# Drag the control with text "File.txt" onto the control with text "Upload file"
driver.pen_drag(BY.text("File.txt"), BY.text("Upload file"))
# Drag the control with id "start_bar" to position (100, 200); drag duration 2 seconds
driver.pen_drag(BY.key("start_bar"), (100, 200), duration=2)
# On the control with id "Canvas", drag from relative position (10, 20) to (100, 200)
driver.pen_drag((10, 20), (100, 200), area=BY.id("Canvas"))
# On the slider, drag from relative position (10, 10) to (10, 200)
driver.pen_drag((10, 10), (10, 200), area=BY.type("Slider"))
```

### pen_inject_gesture

```python
def pen_inject_gesture(gesture: Gesture, pressure: float = None, speed: int = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a custom stylus gesture

**Parameter description**

| Parameter name | Description |
| --- | --- |
| gesture | Custom stylus gesture |
| pressure | Stylus pressure, range [0, 1] |
| speed | Movement speed in px/s; effective when the gesture does not specify a duration; default 600 px/s |

**Return value**

No return value description

**Example**

```python
# Simulate an injected stylus swipe operation
gesture = Gesture()
# Press at position (0.5, 0.5)
gesture.start((0.5, 0.5))
# Move to the position (0.8, 0.8)
gesture.move_to((0.8, 0.8))
# Pause for 1 second
gesture.pause()
# Inject the operation
driver.pen_inject_gesture(gesture)
```

### touchpad_swipe

```python
def touchpad_swipe(direction: str, fingers=3, speed=None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a PC touchpad swipe gesture

**Parameter description**

| Parameter name | Description |
| --- | --- |
| direction | Swipe direction; supports<br>UiParam.LEFT<br>UiParam.RIGHT<br>UiParam.UP<br>UiParam.DOWN |
| fingers | Number of swiping fingers; only 3 and 4 fingers supported |
| speed | Swipe speed |

**Return value**

No return value description

**Example**

```python
# Touchpad: three-finger swipe up, then pause
driver.touchpad_swipe_and_hold(UiParam.UP, fingers=3)
```

### touchpad_swipe_and_hold

```python
def touchpad_swipe_and_hold(direction: str, fingers=3, speed=None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a PC touchpad swipe-then-pause gesture

**Parameter description**

| Parameter name | Description |
| --- | --- |
| direction | Swipe direction; supports<br>UiParam.LEFT<br>UiParam.RIGHT<br>UiParam.UP<br>UiParam.DOWN |
| fingers | Number of swiping fingers; only 3 and 4 fingers supported |
| speed | Swipe speed |

**Return value**

No return value description

**Example**

```python
# Touchpad: three-finger swipe up, then pause
driver.touchpad_swipe_and_hold(UiParam.UP, fingers=3)
```

### click

```python
def click(target: Union[ISelector, IUiComponent, tuple], offset=None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a click operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | Click target |
| offset | Offset of the click coordinates within the target control's area; defaults to (0.5, 0.5) meaning the control center. Supported range is 0 to 1<br>e.g. (0.1, 0.1) means clicking at 10% in x and 10% in y from the target's top-left corner as the origin |

**Return value**

No return value description

**Example**

```python
# Click the Bluetooth control
driver.click(BY.text("Bluetooth"))
# Click the top-left corner of the Bluetooth control (offset 0, 0)
driver.click(BY.text("Bluetooth"), offset=(0, 0))
# Click the Bluetooth control at offset (0.8, 0.8)
driver.click(BY.text("Bluetooth"), offset=(0.8, 0.8))
# Click directly above the Bluetooth control, at a distance of 80% of the control's height (0.5, -0.8)
driver.click(BY.text("Bluetooth"), offset=(0.5, -0.8))
```

### double_click

```python
def double_click(target: Union[ISelector, IUiComponent, tuple], offset=None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate a click operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | Click target |
| offset | Offset of the click coordinates within the target control's area; defaults to (0.5, 0.5) meaning the control center. Supported range is 0 to 1<br>e.g. (0.1, 0.1) means clicking at 10% in x and 10% in y from the target's top-left corner as the origin |

**Return value**

No return value description

**Example**

```python
# Click the Bluetooth control
driver.double_click(BY.text("Test button"))
# Click the top-left corner of the Bluetooth control (offset 0, 0)
driver.double_click(BY.text("Test button"), offset=(0, 0))
```

### long_click

```python
def long_click(target: Union[ISelector, IUiComponent, tuple], press_time: float = 2, offset=None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Perform a long-press operation; the press duration can be specified

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | The target to click; can be a control find condition, a control object, or screen coordinates (specified via tuple,<br>e.g. (100, 200), where 100 is the x coordinate and 200 is the y coordinate), or a control object found with find_component |
| press_time | Long-press duration |
| offset | Offset of the click coordinates within the target control's area; defaults to (0.5, 0.5) meaning the control center. Supported range is 0 to 1<br>e.g. (0.1, 0.1) means clicking at 10% in x and 10% in y from the target's top-left corner as the origin |

**Return value**

No return value description

**Example**

```python
# Long-press the control with text "Button" for 5 seconds
driver.long_click(BY.text("Button"), press_time=5)
# Long-press the position (100, 200) for 5 seconds
driver.long_click((100, 200), press_time=5)
# Long-press the top-left corner of the control with text "Settings" (offset 0, 0)
driver.long_click(BY.text("Settings"), offset=(0, 0))
```

### input_text_on_current_cursor

```python
def input_text_on_current_cursor(text: str)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Input text at the cursor position; this parameter requires device API level >= 20

**Parameter description**

| Parameter name | Description |
| --- | --- |
| text | The text to input |

**Return value**

No return value description

**Example**

```python
# Type "Hello" at the cursor position
driver.input_text_on_current_cursor("Hello")
```

### rotate_crown

```python
def rotate_crown(steps: int, speed: int = None)
```

**Owning module**: `hypium.action.device.uidriver`

**Owning class**: `UiDriver`

**Type**: function

**Description**

Simulate crown rotation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| steps | Number of rotation steps; positive rotates clockwise, negative counterclockwise |
| speed | Rotation speed; range [1, 500]; default 20<br>driver.rotate_crown(50)<br>Rotate the crown 50 steps clockwise<br>driver.rotate_crown(-50)<br>Rotate the crown 50 steps clockwise at speed 60<br>driver.rotate_crown(50, speed=60) |

**Return value**

No return value description

**Example**

```python
# No example
```

# hypium.action.host.cv

**Type**: `module`

## CV

**Type**: `class`

**Description**

Image-processing operations such as image search, cropping, compression, similarity comparison, and sharpness computation

**Import**

```python
from hypium.action.host.cv import CV
```

### imread

```python
def imread(file_path: str)
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Read an image and return an OpenCV-format image object; supports Chinese paths

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

Image object (numpy array)

**Example**

```python
img = CV.imread("/path/to/image.jpeg")
```

### imwrite

```python
def imwrite(img, filepath: str, quality: int = 80)
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Save an image in jpeg format; supports Chinese paths

**Parameter description**

| Parameter name | Description |
| --- | --- |
| img | Image object (numpy array) |
| filepath | Path where the image is saved |
| quality | jpeg image quality; range 0-100 -- lower values mean lower image quality and smaller file size |

**Return value**

No return value description

**Example**

```python
img = CV.imwrite("/path/to/image.jpeg")
```

### compress_image

```python
def compress_image(img_path: str, ratio: float = 0.5, quality=80, out_img_path: str = None)
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Compress the image and save it as jpeg

**Parameter description**

| Parameter name | Description |
| --- | --- |
| img_path | Path of the image to compress |
| ratio | Resolution compression ratio, range 0-1 -- lower values mean lower output resolution and smaller file size |
| quality | jpeg image quality; range 0-100 -- lower values mean lower image quality and smaller file size |
| out_img_path | Output image path; when set to None, img_path is used as the output path, i.e. the original image is modified |

**Return value**

No return value description

**Example**

```python
# Compress the image, modifying the original image
CV.compress_image("/path/to/image.jpeg")
# Compress the image, modifying the original image
CV.compress_image("/path/to/image.jpeg", out_img_path="/path/to/save_image.jpeg")
```

### crop_image

```python
def crop_image(img_path: str, area: Rect, out_img_path: str = None)
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Crop the image

**Parameter description**

| Parameter name | Description |
| --- | --- |
| img_path | Path of the image to crop |
| area | The region kept after cropping, specified with a Rect |
| out_img_path | Output image path; None means modifying the original image |

**Return value**

No return value description

**Example**

```python
# Crop the image, keep the specified region, and modify the original image
CV.crop_image("/path/to/image.jpeg", Rect(left=10, right=100, top=10, bottom=100))
# Crop the image, keep the specified region, and save it to a new image
CV.crop_image("/path/to/image.jpeg", Rect(left=10, right=100, top=10, bottom=100),
out_img_path=/path/to/new.jpeg")
```

### find_image

```python
def find_image(target_image_path: str, background_image_path: str, mode: str = "sift", **kwargs) -> Rect
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Search for the position of the image at target_image_path within the image at backgound_image_path

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target_image_path | Path of the image to find (the search target) |
| background_image_path | Background image path (the search range) |
| mode | Image match mode; supports template and sift. Image resolution/rotation changes affect sift mode relatively little, but sift mode struggles with solid-color images and images without lines that lack complex patterns |
| kwargs | Other configuration parameters<br>min_match_point: supported in sift mode; minimum number of matched feature points -- higher means stricter matching; default 16<br>similarity: supported in template mode; minimum image similarity |

**Return value**

No return value description

**Example**

```python
# Find "target.jpeg" inside "background.jpeg"
image_bounds = CV.find_image("target.jpeg", "background.jpeg")
```

### compare_image

```python
def compare_image(image_path_a: str, image_path_b: str, mode: str = "template", with_color: bool = False) -> float
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Compare the similarity of two images

**Parameter description**

| Parameter name | Description |
| --- | --- |
| image_path_a | The first image |
| image_path_b | The second image |
| mode | Comparison algorithm; "template" uses correlation-coefficient comparison, "sift" uses feature-point comparison |

**Return value**

Image similarity 0-1; the higher the number, the higher the similarity

**Example**

```python
# Compare the similarity of image1.jpeg and image2.jpeg
similarity = CV.compare_image("/path/to/image1.jpeg", "/path/to/image2.jpeg")
```

### calculate_clarity

```python
def calculate_clarity(image_path: str) -> float
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Compute the image's sharpness (implemented by detecting the sharpness of object outlines in the image; cannot be used for solid-color images)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| image_path | Path of the image to process |

**Return value**

A value representing image sharpness; the higher the value, the sharper the image. Sharpness computed this way is not directly comparable across different content
does not provide absolute comparability; sharpness values of images with identical content are comparable.

**Example**

```python
# Compute the image sharpness
clarity = CV.calculate_clarity("/path/to/image.jpeg")
```

### calculate_brightness

```python
def calculate_brightness(image_path: str)
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Compute the image's average brightness

**Parameter description**

| Parameter name | Description |
| --- | --- |
| image_path | Path of the image to process |

**Return value**

No return value description

**Example**

```python
# Compute the image brightness
brightness = CV.calculate_brightness("/path/to/image.jpeg")
```

### encode_qr_code

```python
def encode_qr_code(content: str, save_path: str)
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Generate a QR code

**Parameter description**

| Parameter name | Description |
| --- | --- |
| content | The string to encode in the QR code |
| save_path | Path where the generated QR code image is saved |

**Return value**

No return value description

**Example**

```python
# Generate a QR code
CV.encode_qr_code("test_msg", "/path/to/save_qr_image.jpeg")
```

### decode_qr_code

```python
def decode_qr_code(image_path: str) -> str
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Decode the QR code

**Parameter description**

| Parameter name | Description |
| --- | --- |
| image_path | Path of the QR code image |

**Return value**

The text information in the QR code image; returns an empty string if decoding fails

**Example**

```python
# Decode the QR code
msg = CV.decode_qr_code("/path/to/qr_image.jpeg")
```

### get_video_resolution

```python
def get_video_resolution(file_path: str) -> (int, int)
```

**Owning module**: `hypium.action.host.cv`

**Owning class**: `CV`

**Type**: function

**Description**

Read the video resolution

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

Video resolution, (width, height)

**Example**

```python
# Get the video resolution
resolution = CV.get_video_resolution("test.mp4")
```

# hypium.checker.assertion

**Type**: `module`

## Assert

**Type**: `class`

**Description**

Basic assertion operations, with automatic screenshots on assertion failure
from hypium.checker import Assert

```python
# Built-in module of the UiDriver object, called through driver
driver.Assert
```

### is_true

```python
def is_true(actual: bool, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check that the actual value equals the expected value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value equals the expected value
driver.Assert.is_true(actual, True)
```

### equal

```python
def equal(actual: Any, expect: Any = True, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check that the actual value equals the expected value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value equals the expected value
driver.Assert.equal(actual, "a")
```

### not_equal

```python
def not_equal(actual: Any, expect: Any = True, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check that the actual value does not equal the expected value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value does not equal the expected value
driver.Assert.not_equal(actual, "a")
```

### starts_with

```python
def starts_with(actual: str, expect: str, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check that the actual value starts with the expected value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value starts with the expected value
driver.Assert.starts_with(actual, "Sent to")
```

### ends_with

```python
def ends_with(actual: str, expect: str, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check that the actual value ends with the expected value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value ends with the expected value
driver.Assert.ends_with(actual, "Ad")
```

### contains

```python
def contains(actual: str, expect: str, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check that the actual value contains the expected value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value contains the expected value
driver.Assert.contains(actual, "Send")
```

### greater

```python
def greater(actual: Any, expect: Any, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check whether actual is greater than expect; throws TestAssertionError if not satisfied

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value is greater than the expected value
driver.Assert.greater(actual, 100)
```

### greater_equal

```python
def greater_equal(actual: Any, expect: Any, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check whether actual is greater than or equal to expect; throws TestAssertionError if not satisfied

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value is greater than the expected value
driver.Assert.greater_equal(actual, 100)
```

### match_regexp

```python
def match_regexp(actual: Any, expect: Any, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check whether actual matches the regular expression expect; throws TestAssertionError if not satisfied

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value matches the expected regular expression
driver.Assert.match_regexp(actual, r"Week.+")
```

### less

```python
def less(actual: Any, expect: Any, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check whether actual is less than expect; throws TestAssertionError if not satisfied

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value is less than the expected value
driver.Assert.less(actual, 100)
```

### less_equal

```python
def less_equal(actual: Any, expect: Any, fail_msg: str = None)
```

**Owning module**: `hypium.checker.assertion`

**Owning class**: `Assert`

**Type**: function

**Description**

Check whether actual is less than or equal to expect; throws TestAssertionError if not satisfied

**Parameter description**

| Parameter name | Description |
| --- | --- |
| actual | Actual value |
| expect | Expected value |
| fail_msg | Message printed when the check fails |

**Return value**

No return value description

**Example**

```python
# Check that the actual value is less than or equal to the expected value
driver.Assert.less_equal(actual, 100)
```

# hypium.exception

**Type**: `module`

## HypiumNotSupportError

**Type**: `class`

**Description**

Thrown when the operation is not supported on the current system version/settings

**Import**

```python
from hypium.exception import HypiumNotSupportError
```

## HypiumNotImplementError

**Type**: `class`

**Description**

Thrown when a feature is planned but not yet implemented in the current code

**Import**

```python
from hypium.exception import HypiumNotImplementError
```

## HypiumOperationFailError

**Type**: `class`

**Description**

Thrown when an interface operation fails

**Import**

```python
from hypium.exception import HypiumOperationFailError
```

## HypiumParamError

**Type**: `class`

**Description**

Thrown when an input parameter is invalid

**Import**

```python
from hypium.exception import HypiumParamError
```

## HypiumBackendObjectDropped

**Type**: `class`

**Description**

Thrown when the backend object is destroyed unexpectedly

**Import**

```python
from hypium.exception import HypiumBackendObjectDropped
```

## HypiumParamDirectionError

**Type**: `class`

**Description**

Operation direction argument error

**Import**

```python
from hypium.exception import HypiumParamDirectionError
```

## HypiumParamSideError

**Type**: `class`

**Description**

Position argument error

**Import**

```python
from hypium.exception import HypiumParamSideError
```

## HypiumParamUiTargetError

**Type**: `class`

**Description**

Ui operation target argument error

**Import**

```python
from hypium.exception import HypiumParamUiTargetError
```

## HypiumParamAreaError

**Type**: `class`

**Description**

Screen area type argument error

**Import**

```python
from hypium.exception import HypiumParamAreaError
```

## HypiumParamTouchModeError

**Type**: `class`

**Description**

Touch operation mode argument error

**Import**

```python
from hypium.exception import HypiumParamTouchModeError
```

## HypiumComponentNotFoundError

**Type**: `class`

**Description**

Control search failure exception

**Import**

```python
from hypium.exception import HypiumComponentNotFoundError
```

# hypium.model.basic_data_type

**Type**: `module`

## Rect

**Type**: `class`

**Description**

Represents the position of a rectangular area

**Import**

```python
from hypium.model.basic_data_type import Rect
```

### get_size

```python
def get_size() -> (int, int)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `Rect`

**Type**: function

**Description**

Get the width and length of the rectangular area

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

tuple; (width, height)

**Example**

```python
# No example
```

### get_center

```python
def get_center() -> (int, int)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `Rect`

**Type**: function

**Description**

Get the center coordinates of the rectangular area

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

(center_x, center_y)

**Example**

```python
# No example
```

### get_pos

```python
def get_pos(x_offset: float, y_offset: float) -> (int, int)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `Rect`

**Type**: function

**Description**

Get the absolute coordinates of the specified position inside the rectangular area

**Parameter description**

| Parameter name | Description |
| --- | --- |
| x_offset | Offset in the x direction inside the rectangular area; supports relative distances [0, 1] -- values greater than 1 mean absolute length |
| y_offset | Offset in the y direction inside the rectangular area; supports relative distances [0, 1] -- values greater than 1 mean absolute length |

**Return value**

No return value description

**Example**

```python
# No example
```

## Point

**Type**: `class`

**Description**

Represents a coordinate point

**Import**

```python
from hypium.model.basic_data_type import Point
```

### to_tuple

```python
def to_tuple()
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `Point`

**Type**: function

**Description**

Convert the Point object to a tuple, (x, y)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

## MatchPattern

**Type**: `class`

**Description**

Specify the match pattern of the BY selector, e.g. BY.text("app_", MatchPattern.STARTS_WITH)
```
from hypium.model import MatchPattern
```

**Import**

```python
from hypium.model.basic_data_type import MatchPattern
```

## WindowMode

**Type**: `class`

**Description**

Represents the window state; the return type of UiWindow.getWindowMode
```
from hypium.model import WindowMode
```

**Import**

```python
from hypium.model.basic_data_type import WindowMode
```

## ResizeDirection

**Type**: `class`

**Description**

Window resize direction; used when calling UiWindow.resize
```
from hypium.model import ResizeDirection
```

**Import**

```python
from hypium.model.basic_data_type import ResizeDirection
```

## WindowFilter

**Type**: `class`

**Description**

Get the matching window by the specified condition
```
from hypium.model import WindowFilter
```

**Import**

```python
from hypium.model.basic_data_type import WindowFilter
```

### title

```python
def title(title: str)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `WindowFilter`

**Type**: function

**Description**

Specify the window title

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
filter = WindowFilter().title("Music")
```

### bundle_name

```python
def bundle_name(bundle_name: str)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `WindowFilter`

**Type**: function

**Description**

Specify the app bundle name that owns the window

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
filter = WindowFilter().bundle_name("com.example.hap")
```

### focused

```python
def focused(focused: bool = True)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `WindowFilter`

**Type**: function

**Description**

Specify whether the window has focus

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
filter = WindowFilter().focused(True)
```

### actived

```python
def actived(actived: bool = True)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `WindowFilter`

**Type**: function

**Description**

Specify whether the window is active

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
filter = WindowFilter().actived(True)
```

## DisplayRotation

**Type**: `class`

**Description**

Screen rotation angle; used in UiDriver.setDisplayRotation
```
from hypium.model import DisplayRotation
```

**Import**

```python
from hypium.model.basic_data_type import DisplayRotation
```

## MouseButton

**Type**: `class`

**Description**

Mouse button
```
from hypium.model import MouseButton
```

**Import**

```python
from hypium.model.basic_data_type import MouseButton
```

## KeyCode

**Type**: `class`

**Description**

OpenHarmony keyboard codes
```
from hypium.model import KeyCode
```

**Import**

```python
from hypium.model.basic_data_type import KeyCode
```

## UiParam

**Type**: `class`

**Description**

Constants for Ui operation control
```
from hypium.model import UiParam
```

**Import**

```python
from hypium.model.basic_data_type import UiParam
```

## DeviceType

**Type**: `class`

**Description**

Device type
```
from hypium.model import DeviceType
```

**Import**

```python
from hypium.model.basic_data_type import DeviceType
```

## AppState

**Type**: `class`

**Description**

Application state constants

**Import**

```python
from hypium.model.basic_data_type import AppState
```

## TouchPadSwipeOptions

**Type**: `class`

**Description**

Touchpad swipe selector

**Import**

```python
from hypium.model.basic_data_type import TouchPadSwipeOptions
```

### stay

```python
def stay(stay: bool = True)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `TouchPadSwipeOptions`

**Type**: function

**Description**

Specify whether to pause at the operation's end position

**Parameter description**

| Parameter name | Description |
| --- | --- |
| stay | Whether to pause for one second after the swipe ends; default FALSE |

**Return value**

No return value description

**Example**

```python
option = TouchPadSwipeOptions().stay(True)
```

### speed

```python
def speed(speed: int)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `TouchPadSwipeOptions`

**Type**: function

**Description**

Specify the speed

**Parameter description**

| Parameter name | Description |
| --- | --- |
| speed | Touchpad multi-finger swipe speed; default 2000; range 200-40000 -- values outside the range fall back to the default (2000) |

**Return value**

No return value description

**Example**

```python
option = TouchPadSwipeOptions().speed(2000)
```

## InputTextMode

**Type**: `class`

**Description**

Input mode selector

**Import**

```python
from hypium.model.basic_data_type import InputTextMode
```

### paste

```python
def paste(paste: bool = False)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `InputTextMode`

**Type**: function

**Description**

Whether to specify copy-paste input for text.
1. When the input text contains Chinese characters or special characters, or is longer than 200 characters, input is always done via copy-paste regardless of this parameter's value.
2. On smart wearable devices, this interface does not support copy-paste input.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Input text by pasting from the clipboard
driver.input_text(BY.type("TextInput"), "123456789", mode=InputTextMode().paste(True))
```

### addition

```python
def addition(addition: bool = False)
```

**Owning module**: `hypium.model.basic_data_type`

**Owning class**: `InputTextMode`

**Type**: function

**Description**

Whether input text is appended

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# Append input text
driver.input_text(BY.type("TextInput"), "Test", mode=InputTextMode().addition(True))
```

# hypium.model.driver_config

**Type**: `module`

## DriverConfig

**Type**: `class`

**Description**

Configure driver execution parameters; no configuration items yet

**Import**

```python
from hypium.model.driver_config import DriverConfig
```

# hypium.uidriver.by

**Type**: `module`

## By

**Type**: `class`

**Description**

Control selector; specifies controls in click/search interfaces, e.g. BY.text("Chinese").key("xxxx")
Note: methods of this class accept positional arguments only; key=value specification is not supported

**Import**

```python
from hypium.uidriver.by import By
```

### set_config

```python
def set_config(config_name, config_value)
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Set the control-search strategy configuration

**Parameter description**

| Parameter name | Description |
| --- | --- |
| config_name | Configuration item name |
| config_value | Configuration item value |

**Return value**

No return value description

**Example**

```python
# No example
```

### text

```python
def text(txt: str, mp: MatchPattern = MatchPattern.EQUALS) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by text

**Parameter description**

| Parameter name | Description |
| --- | --- |
| txt | The control's text property value |
| mp | Match pattern; MatchPattern enum variable |

**Return value**

No return value description

**Example**

```python
# No example
```

### key

```python
def key(key: str, mp: MatchPattern = None) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by key

**Parameter description**

| Parameter name | Description |
| --- | --- |
| key | The control's key property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### id

```python
def id(compId: str, mp: MatchPattern = None) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by id

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### type

```python
def type(tp: str, mp: MatchPattern = None) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by control type

**Parameter description**

| Parameter name | Description |
| --- | --- |
| tp | The control's type property value |
| mp | Match pattern; default Exact match; supports types in the MatchPattern enum |

**Return value**

No return value description

**Example**

```python
# No example
```

### hint

```python
def hint(hint: str, mp: MatchPattern = None)
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its hint property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| hint | The control's type property value |
| mp | Match pattern; default Exact match; supports types in the MatchPattern enum |

**Return value**

No return value description

**Example**

```python
# No example
```

### checkable

```python
def checkable(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its checkable property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's checkable property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### longClickable

```python
def longClickable(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its longClickable property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's longClickable property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### clickable

```python
def clickable(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its clickable property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's clickable property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### scrollable

```python
def scrollable(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its scrollable property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's scrollable property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### enabled

```python
def enabled(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its enabled property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's enabled property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### focused

```python
def focused(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its focused property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's focused property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### selected

```python
def selected(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its selected property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's selected property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### checked

```python
def checked(b: bool = True) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its checked property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| b | The target control's checked property value |

**Return value**

No return value description

**Example**

```python
# No example
```

### isBefore

```python
def isBefore(by: 'By') -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Specify that the control is located before another control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| by | Another control specified via By |

**Return value**

No return value description

**Example**

```python
# No example
```

### isAfter

```python
def isAfter(by: 'By') -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Specify that the control is located after another control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| by | Another control specified via By |

**Return value**

No return value description

**Example**

```python
# No example
```

### description

```python
def description(description: str, mp: MatchPattern = MatchPattern.EQUALS) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Select a control by its description property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| description | Description content |
| mp | Match pattern; MatchPattern enum variable |

**Return value**

No return value description

**Example**

```python
# No example
```

### inWindow

```python
def inWindow(package_name: str) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Specify that the control is located in the window of the specified app

**Parameter description**

| Parameter name | Description |
| --- | --- |
| package_name | App bundle name |

**Return value**

No return value description

**Example**

```python
# No example
```

### within

```python
def within(by: 'By')
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Specify that the control is currently located inside another control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| by | Another control specified via By |

**Return value**

No return value description

**Example**

```python
# No example
```

### xpath

```python
def xpath(xpath: str)
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Find a control via xpath (note that xpath cannot be used together with other search methods; the control object found via xpath
only supports reading control properties and the click/longClick/doubleClick/inputText/clearText operations)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| xpath | The control's xpath path |

**Return value**

No return value description

**Example**

```python
# No example
```

### abspath

```python
def abspath(abspath: str)
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Find a control via the non-standard absolute path generated in the uiviewer plugin (the control index starts at 0) (note that abspath cannot be used together with other search methods,
control objects found via xpath only support reading control properties and the click/longClick/doubleClick/inputText/clearText operations)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| abspath | Non-standard absolute path generated in the uiviewer plugin |

**Return value**

No return value description

**Example**

```python
# No example
```

### originalText

```python
def originalText(value: str, mp: MatchPattern = MatchPattern.EQUALS) -> 'By'
```

**Owning module**: `hypium.uidriver.by`

**Owning class**: `By`

**Type**: function

**Description**

Specify the control's originalText property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| value | Property value |

**Return value**

No return value description

**Example**

```python
# No example
```

# hypium.uidriver.uicomponent

**Type**: `module`

## UiComponent

**Type**: `class`

**Description**

Ui control object; provides interfaces for operating the control and reading its properties.
Note: methods of this class accept positional arguments only; key=value specification is not supported
```
from hypium.uidriver.uicomponent import UiComponent
```

**Import**

```python
from hypium.uidriver.uicomponent import UiComponent
```

### click

```python
def click() -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Click the control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### doubleClick

```python
def doubleClick() -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Double-click the control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### longClick

```python
def longClick() -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Long-press the control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getId

```python
def getId() -> int
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's id

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

Before API 9, returns the numeric id the system assigned to the control; from API 9 onward, returns the id set by the user for the control

**Example**

```python
# No example
```

### getKey

```python
def getKey() -> str
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the user-set control id value; this interface was removed above API 9 -- use getId() instead

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

The control id value set by the user

**Example**

```python
# No example
```

### getText

```python
def getText() -> str
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's text property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getType

```python
def getType() -> str
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's type property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isClickable

```python
def isClickable() -> bool
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's clickable property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isScrollable

```python
def isScrollable() -> bool
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's scrollable property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isEnabled

```python
def isEnabled() -> bool
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's enabled property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isFocused

```python
def isFocused() -> bool
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's focused property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isLongClickable

```python
def isLongClickable()
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's longClickable property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isChecked

```python
def isChecked()
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's checked property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isCheckable

```python
def isCheckable()
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's checkable property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isSelected

```python
def isSelected()
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's selected property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### inputText

```python
def inputText(text: str, mode: InputTextMode = None) -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Input text into the control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### clearText

```python
def clearText() -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Clear the text in the control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### scrollSearch

```python
def scrollSearch(by: By, vertical: bool = None, offset: int = None) -> 'UiComponent'
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Scroll up and down within the current control to search for the target control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| by | Target control selector By |
| offset | Distance between the scroll start/end points and the control border, in pixels (device API level >= 18) |
| vertical | Whether to scroll vertically; defaults to vertical (device API level >= 18). Note: due to underlying API limits,<br>if the offset parameter is specified, vertical must also be specified, otherwise an exception is thrown |

**Return value**

No return value description

**Example**

```python
# Swipe to search for a control; defaults to vertical scrolling
scroll_area_component = driver.find_component(BY.type("List"))
if scroll_area_component:
# Scroll vertically to search
target_component = scroll_area_component.scrollSearch(BY.text("System"))
# Scroll horizontally to search (supported on API >= 18)
target_component = scroll_area_component.scrollSearch(BY.text("System"), vertical=False)
# Set the distance (deadzone) between the swipe start point and the edge of the swipe area; do not exceed 50% of the scrollable control's height (vertical swipe) / width (horizontal swipe)
# Note: due to underlying API limits, if the offset parameter is specified, the vertical parameter must also be specified
target_component = scroll_area_component.scrollSearch(BY.text("System"), vertical=True, offset=30)
```

### scrollToTop

```python
def scrollToTop(speed: int = 600) -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Scroll to the top of the current control; note that for some controls the scrollable area differs from the control's actual size, which may make scrolling ineffective

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### scrollToBottom

```python
def scrollToBottom(speed: int = 600) -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Scroll to the bottom of the current control; note that for some controls the scrollable area differs from the control's actual size, which may make scrolling ineffective

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getDescription

```python
def getDescription() -> str
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's description property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getBounds

```python
def getBounds() -> Rect
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's bounds

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

A Rect object representing the control's bounds; access its left/right/top/bottom properties for the bounds

**Example**

```python
# No example
```

### getBoundsCenter

```python
def getBoundsCenter() -> Point
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get the control's center position

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

A Point object representing the control's center; access its x/y properties for the coordinates, or call to_tuple() to convert it to a Python (x, y) tuple

**Example**

```python
# No example
```

### dragTo

```python
def dragTo(target: 'UiComponent') -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Drag the current control onto another control

**Parameter description**

| Parameter name | Description |
| --- | --- |
| target | The other control object |

**Return value**

No return value description

**Example**

```python
# No example
```

### pinchOut

```python
def pinchOut(scale: float) -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Pinch-zoom the control in by the specified ratio

**Parameter description**

| Parameter name | Description |
| --- | --- |
| scale | Zoom-in ratio, e.g. 1.5 |

**Return value**

No return value description

**Example**

```python
# No example
```

### pinchIn

```python
def pinchIn(scale: float) -> None
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Pinch-zoom the control out by the specified ratio

**Parameter description**

| Parameter name | Description |
| --- | --- |
| scale | Zoom-out ratio, e.g. 0.5 |

**Return value**

No return value description

**Example**

```python
# No example
```

### getHint

```python
def getHint()
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Read the control's hint property

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getAllProperties

```python
def getAllProperties() -> JsonBase
```

**Owning module**: `hypium.uidriver.uicomponent`

**Owning class**: `UiComponent`

**Type**: function

**Description**

Get all properties

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

# hypium.uidriver.uiwindow

**Type**: `module`

## UiWindow

**Type**: `class`

**Description**

Window object; provides interfaces for reading window-related properties and operating the window,
Note: methods of this class accept positional arguments only; key=value specification is not supported
```
from hypium.uidriver.uiwindow import UiWindow
```

**Import**

```python
from hypium.uidriver.uiwindow import UiWindow
```

### getBundleName

```python
def getBundleName() -> str
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Get the app bundle name of the window

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getBounds

```python
def getBounds() -> Rect
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Get the window bounds

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getTitle

```python
def getTitle() -> str
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Get the window's title property value

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### getWindowMode

```python
def getWindowMode() -> WindowMode
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Get the window mode

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

Returns the WindowMode enum type, representing the window's different modes

**Example**

```python
# No example
```

### isFocused

```python
def isFocused() -> bool
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Get the window's focused property value (whether it has focus)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### isActived

```python
def isActived() -> bool
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Get the window's active property value (whether it is active)

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### focus

```python
def focus() -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Give the current window focus

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### moveTo

```python
def moveTo(x: int, y: int) -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Move the current window to the specified coordinates

**Parameter description**

| Parameter name | Description |
| --- | --- |
| x | x coordinate value |
| y | y coordinate value |

**Return value**

No return value description

**Example**

```python
# No example
```

### resize

```python
def resize(width: int, height: int, direction: ResizeDirection) -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Resize the window according to the passed width, height, and resize direction. Works for windows that support resizing.

**Parameter description**

| Parameter name | Description |
| --- | --- |
| width | Width of the window after adjustment |
| height | Height of the window after adjustment |
| direction | Direction of the window adjustment |

**Return value**

No return value description

**Example**

```python
# No example
```

### split

```python
def split() -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Switch the window mode to split-screen mode. Works for windows that support split-screen switching

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### maximize

```python
def maximize() -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Maximize the window. Works for windows that support the maximize operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### minimize

```python
def minimize() -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Minimize the window. Works for windows that support the minimize operation

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### resume

```python
def resume() -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Restore the window to its previous window mode

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### close

```python
def close() -> None
```

**Owning module**: `hypium.uidriver.uiwindow`

**Owning class**: `UiWindow`

**Type**: function

**Description**

Close the window

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

# hypium.webdriver.webdriver_setup_tool

**Type**: `module`

## WebDriverSetupTool

**Type**: `class`

**Description**

webdriver initialization tool; the user must deploy the chromedriver binary into the res/web_debug_tools/chromedriver_{version} directory under the hypium install directory

**Import**

```python
from hypium.webdriver.webdriver_setup_tool import WebDriverSetupTool
```

### driver

```python
def driver() -> webdriver.Remote
```

**Owning module**: `hypium.webdriver.webdriver_setup_tool`

**Owning class**: `WebDriverSetupTool`

**Type**: property

**Description**

selenium webdriver

### set_chromedriver_exe_path

```python
def set_chromedriver_exe_path(chromedriver_exe_path)
```

**Owning module**: `hypium.webdriver.webdriver_setup_tool`

**Owning class**: `WebDriverSetupTool`

**Type**: function

**Description**

Set the path of the chromedriver executable to use

**Parameter description**

| Parameter name | Description |
| --- | --- |
| - | - |

**Return value**

No return value description

**Example**

```python
# No example
```

### set_chromedriver_exe_search_path

```python
def set_chromedriver_exe_search_path(chromedriver_exe_search_path)
```

**Owning module**: `hypium.webdriver.webdriver_setup_tool`

**Owning class**: `WebDriverSetupTool`

**Type**: function

**Description**

Set the chromedriver storage path; multiple versions and architectures of chromedriver can be stored, and the appropriate version is matched automatically based on the platform and the device's webview version

**Parameter description**

| Parameter name | Description |
| --- | --- |
| chromedriver_exe_search_path | chromedriver save path; directory structure:<br>chromedriver_exe_search_path<br>|--chromedriver_114<br>|-- chromedriver.exe  windows version<br>|-- chromedriver      linux version<br>|-- chromedriver.mac  mac version<br>|--chromedriver_132<br>|-- chromedriver.exe windows version<br>|-- chromedriver     linux version<br>|-- chromedriver.mac  mac version |

**Return value**

No return value description

**Example**

```python
# No example
```

### connect

```python
def connect(bundle_name, remote_devtools_port=None, connection_timeout=60, options=None) -> webdriver.Remote
```

**Owning module**: `hypium.webdriver.webdriver_setup_tool`

**Owning class**: `WebDriverSetupTool`

**Type**: function

**Description**

Connect to the specified app's webview

**Parameter description**

| Parameter name | Description |
| --- | --- |
| bundle_name | Target app bundle name |
| remote_devtools_port | Debugging port of the target app's webview; not needed for apps using the built-in system webview engine,<br>required for custom webview engines. |
| connection_timeout | Connection timeout |
| options | Other options passed to the selenium webdriver |

**Return value**

No return value description

**Example**

```python

# First download the matching chromedriver from the chromedriver website and put it into the res/web_debug_tools/chromedriver_{version} directory under the hypium install directory
# For example, put chromedriver version 114 into the res/web_debug_tools/chromedriver_114 directory
# Create the web initialization tool
web_tools =  WebDriverSetupTool(driver)
# Connect to the app's webview
web_tools.connect("com.huawei.hmos.browser")
# Call a method on webdriver (Selenium's webdriver)
web_tools.driver.get("https://baidu.com")
# Close/release the driver
web_tools.close()
```

