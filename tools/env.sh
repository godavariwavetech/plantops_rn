# C: is full, so every cache and temp file goes to D:. Downloaded libraries are read from the C: Gradle cache.
export GRADLE_USER_HOME=D:/client/.tmp/gradle
export GRADLE_RO_DEP_CACHE=C:/Users/HP/.gradle/caches
export TMP=D:/client/.tmp/temp TEMP=D:/client/.tmp/temp
export npm_config_cache=D:/client/.tmp/npm-cache
export JAVA_TOOL_OPTIONS=-Djava.io.tmpdir=D:/client/.tmp/temp
export ANDROID_HOME=C:/Users/HP/AppData/Local/Android/Sdk
GRADLE=$(echo /c/Users/HP/.gradle/wrapper/dists/gradle-9.4.1-bin/*/gradle-9.4.1/bin/gradle)
