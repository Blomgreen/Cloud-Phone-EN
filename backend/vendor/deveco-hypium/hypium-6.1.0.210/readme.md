## Installation instructions

### Automatic installation

In the current directory, run the following command in the Python environment where the packages are needed.

```bash
# Install the base package; use -g to install the combined bundle.
python install.py -g hypium_basic


Run the following command to see the target package versions

```bash
python install.py --show-version
```

Run the following command to list the packages to install

```bash
python install.py -l
```

### Manual installation

#### Install the base package

Use pip install to install the four pip packages in this directory.
Because of dependencies, install them in this order:
xdevice, xdevice-devicetest, xdevice-ohos, hypium
Install commands:

```bash
pip install xdevice-6.1.0.210.tar.gz
pip install xdevice-devicetest-6.1.0.210.whl
pip install xdevice-ohos-6.1.0.210.whl
pip install hypium-6.1.0.210.tar.gz
```
