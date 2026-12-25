#!/usr/bin/env bash
# Builds an APK: scripts/build_apk.sh debug|release
set -euo pipefail
cd "$(dirname "$0")/.."
mode="${1:?use: debug or release}"
flutter="$(command -v flutter || echo /f/flutter_sdk/flutter/bin/flutter.bat)"
export JAVA_HOME="${JAVA_HOME:-F:/jdk/jdk-21.0.13+9}" ANDROID_HOME="${ANDROID_HOME:-F:/android_sdk}"
export GRADLE_USER_HOME="${GRADLE_USER_HOME:-F:/gradle_home}" PUB_CACHE="${PUB_CACHE:-F:/pub_cache}"
"$flutter" build apk "--$mode"
