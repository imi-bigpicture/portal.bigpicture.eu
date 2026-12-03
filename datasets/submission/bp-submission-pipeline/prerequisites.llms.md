# Prerequisites

Before you can run the submission pipeline your machine needs six tools: **Docker + Compose v2**, **Git**, the **GitHub CLI (`gh`)**, **make**, **OpenSSL**, and **Python 3.12+**. Each section below gives the install command for your OS and a verify step to confirm it worked.

> **IMPORTANT:**
>
> You also need **access** to the private BigPicture repositories — see [Access](../../../datasets/submission/index.llms.md#access).

> **NOTE:**
>
> All Linux commands on this page use `apt`. On other distributions substitute your package manager — `dnf` (Fedora/RHEL), `pacman` (Arch), `apk` (Alpine), or `zypper` (openSUSE) — and adjust package names as needed.

## Docker + Compose v2

## Windows

Install **Docker Desktop** (includes Compose v2) with the package manager:

``` powershell
winget install --id Docker.DockerDesktop -e
```

Then launch **Docker Desktop** once so the engine starts.

## macOS

Install **Docker Desktop** (includes Compose v2) with Homebrew:

``` bash
brew install --cask docker
```

Then launch **Docker Desktop** once so the engine starts.

## Linux

Install **Docker Engine** and the **Compose v2 plugin** using these commands:

``` bash
sudo apt update
sudo apt install -y curl
curl -fsSL https://get.docker.com | sh
sudo apt install -y docker-compose-plugin
```

> **WARNING:**
>
> This is a **network block, not a credentials problem**. `get.docker.com` is public and needs no login. A firewall or proxy on your network reset the connection.
>
> On **Ubuntu**, install Docker from Ubuntu’s own repositories instead (tested on 22.04 and 24.04):
>
> ``` bash
> sudo apt update
> sudo apt install -y docker.io docker-compose-v2
> ```
>
> The pipeline later downloads its container images, which a blocking network will also stop. Ask your IT department to allow these domains:
>
> | Domain | Used for |
> |----|----|
> | `get.docker.com`, `download.docker.com` | Installing Docker (not needed with the fallback above) |
> | `ghcr.io`, `pkg-containers.githubusercontent.com` | The pipeline’s images |
> | `registry-1.docker.io`, `auth.docker.io`, `production.cloudflare.docker.com` | The PostgreSQL image from Docker Hub |

Add your user to the `docker` group so you can run Docker without `sudo`:

``` bash
sudo usermod -aG docker $USER
```

Log out and back in for the group change to take effect.

> **TIP:**
>
> ``` bash
> docker --version
> docker compose version
> ```

## Git

## Windows

``` powershell
winget install --id Git.Git -e
```

Restart any open terminals after installing.

## macOS

``` bash
brew install git
```

## Linux

``` bash
sudo apt install -y git
```

> **TIP:**
>
> ``` bash
> git --version
> ```

## GitHub CLI (`gh`)

## Windows

``` powershell
winget install --id GitHub.cli -e
```

## macOS

``` bash
brew install gh
```

## Linux

``` bash
sudo apt install gh
```

> **TIP:**
>
> ``` bash
> gh --version
> ```

## make

On **Windows**, `make` is bundled with Git for Windows — no separate install. You only need to add Git’s tool folder to your system PATH once.

## Windows

Git for Windows ships `make` in `C:\Program Files\Git\usr\bin`. Add that folder to your system PATH:

1.  Press the **Windows key**, type **environment variables**, and open **“Edit the system environment variables”**.

2.  Click **Environment Variables…**

3.  Under **System variables**, select **Path** and click **Edit…**

4.  Click **New** and paste:

        C:\Program Files\Git\usr\bin

5.  Click **OK** three times, then restart any open terminals.

> **NOTE:**
>
> If you installed Git to a custom location, replace `C:\Program Files\Git` with your actual install path. The `openssl` command in the next section lives in the same folder, so this one PATH change covers both.

## macOS

Install GNU make via Homebrew and make it the default `make`:

``` bash
brew install make
echo 'export PATH="$(brew --prefix)/opt/make/libexec/gnubin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

If you use Bash instead of Zsh, replace `~/.zshrc` with `~/.bash_profile`.

## Linux

``` bash
sudo apt install -y make
```

> **TIP:**
>
> ``` bash
> make --version
> ```

## OpenSSL

On **Windows**, OpenSSL ships in the same Git folder you already added to PATH in the make step — no extra install needed.

On **macOS**, the system `openssl` command is actually LibreSSL. The pipeline needs real OpenSSL, so we install it via Homebrew.

## Windows

No additional install needed. Open a new terminal and confirm it is available:

``` powershell
openssl version
```

## macOS

``` bash
brew install openssl
echo 'export PATH="$(brew --prefix)/opt/openssl@3/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

If you use Bash instead of Zsh, replace `~/.zshrc` with `~/.bash_profile`.

## Linux

``` bash
sudo apt install -y openssl
```

> **TIP:**
>
> ``` bash
> openssl version
> ```

## Python

The pipeline requires **Python 3.12 or later**.

## Windows

``` powershell
winget install --id Python.Python.3.12 -e
```

Restart any open terminals after installing.

## macOS

``` bash
brew install python@3.12
```

## Linux

On **Ubuntu 24.04 and later**, Python 3.12 is in the default repositories:

``` bash
sudo apt install -y python3.12
```

On **Ubuntu 22.04**, install it via the deadsnakes PPA:

``` bash
sudo add-apt-repository ppa:deadsnakes/ppa
sudo apt update
sudo apt install -y python3.12
```

> **TIP:**
>
> ``` bash
> python3.12 --version
> ```
>
> On Windows, use `python --version` instead.

Once every tool reports a version, continue to [GitHub access](../../../datasets/submission/bp-submission-pipeline/github-access.llms.md).
