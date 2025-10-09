FROM openjdk:17-slim

# Environment variables for Android SDK
ENV ANDROID_HOME=/sdk
ENV ANDROID_SDK_ROOT=/sdk
ENV PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools
ENV OUT_DIR=/output

# Install required dependencies
RUN apt-get update && apt-get install -y wget unzip git && rm -rf /var/lib/apt/lists/*

# Download Android command line tools
RUN mkdir -p /sdk/cmdline-tools && \
    wget https://dl.google.com/android/repository/commandlinetools-linux-9477386_latest.zip -O /cmdtools.zip && \
    unzip /cmdtools.zip -d /sdk/cmdline-tools && \
    mv /sdk/cmdline-tools/cmdline-tools /sdk/cmdline-tools/latest && \
    rm /cmdtools.zip

# Install required Android SDK packages
RUN yes | sdkmanager --licenses && \
    sdkmanager "platforms;android-34" "build-tools;34.0.0" "platform-tools"

WORKDIR /home/gradle/project

COPY ./AREA .

CMD echo "sdk.dir=$ANDROID_HOME" > local.properties && \
    GRADLE_USER_HOME=/gradle_cache ./gradlew assembleRelease \
    --info --stacktrace --no-daemon --build-cache && \
    mkdir -p $OUT_DIR && \
    cp app/build/outputs/apk/release/app-release-unsigned.apk $OUT_DIR && \
    ls -lh $OUT_DIR
