FROM maven:3.9.11-eclipse-temurin-21-noble

# Environment variables for Android SDK
ENV ANDROID_HOME=/sdk
ENV ANDROID_SDK_ROOT=/sdk
ENV PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools
ENV OUT_DIR=/output

# Default keystore settings (for demo purposes only)
ENV KEYSTORE_PATH=/keystore/dev-key.keystore
ENV KEY_ALIAS=dev-key
ENV KEYSTORE_PASSWORD=android
ENV KEY_PASSWORD=android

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

RUN mkdir -p /keystore && \
    keytool -genkeypair \
        -v -keystore $KEYSTORE_PATH \
        -keyalg RSA -keysize 2048 -validity 10000 \
        -alias $KEY_ALIAS \
        -storepass $KEYSTORE_PASSWORD \
        -keypass $KEY_PASSWORD \
        -dname "CN=Dev, OU=Dev, O=Dev, L=Lyon, S=RA, C=FR"

WORKDIR /home/gradle/project

COPY ./AREA .

RUN ./gradlew ktlintCheck --no-daemon --build-cache

# Build + signature
CMD echo "sdk.dir=$ANDROID_HOME" > local.properties && \
    GRADLE_USER_HOME=/gradle_cache ./gradlew assembleRelease --no-daemon --build-cache && \
    mkdir -p $OUT_DIR && \
    cp app/build/outputs/apk/release/app-release-unsigned.apk /tmp/client.apk && \
    $ANDROID_HOME/build-tools/34.0.0/apksigner sign \
      --ks $KEYSTORE_PATH \
      --ks-key-alias $KEY_ALIAS \
      --ks-pass pass:$KEYSTORE_PASSWORD \
      --key-pass pass:$KEY_PASSWORD \
      --out /tmp/client-signed.apk \
      /tmp/client.apk && \
    $ANDROID_HOME/build-tools/34.0.0/apksigner verify /tmp/client-signed.apk && \
    cp /tmp/client-signed.apk $OUT_DIR/client.apk && \
    ls -lh $OUT_DIR/client.apk
