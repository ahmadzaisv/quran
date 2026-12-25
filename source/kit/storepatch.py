# what the two phone projects need beyond Capacitor's own template
import re
S='/home/claude/store/'
def edit(p,*pairs):
    s=open(S+p).read()
    for a,b in pairs:
        if b in s:continue
        assert s.count(a)>=1,(p,a[:80]);s=s.replace(a,b,1)
    open(S+p,'w').write(s)
edit('android/app/src/main/AndroidManifest.xml',('    <uses-permission android:name="android.permission.INTERNET" />','''    <uses-permission android:name="android.permission.INTERNET" />
    <!-- the recitation microphone; asked for only when it is used -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <!-- prayer times and qibla; a city can be chosen instead -->
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <!-- prayer reminders and the player on the lock screen -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
    <uses-feature android:name="android.hardware.location" android:required="false" />'''))
p='android/app/src/main/res/values/ic_launcher_background.xml';s=open(S+p).read();open(S+p,'w').write(s.replace('#FFFFFF','#2a1638'))
p='ios/App/App/Info.plist';s=open(S+p).read()
if 'NSMicrophoneUsageDescription' not in s:
    add='''	<key>CFBundleLocalizations</key>
	<array><string>ps</string><string>fa</string><string>ur</string><string>en</string></array>
	<key>ITSAppUsesNonExemptEncryption</key>
	<false/>
	<key>NSMicrophoneUsageDescription</key>
	<string>Recite an ayah and the app finds it. The sound is recognised on your phone and is not sent anywhere.</string>
	<key>NSSpeechRecognitionUsageDescription</key>
	<string>Say the name of a surah or an ayah and the app opens it.</string>
	<key>NSLocationWhenInUseUsageDescription</key>
	<string>Used on your phone only, to work out prayer times and the direction of the qibla.</string>
	<key>NSMotionUsageDescription</key>
	<string>Used to turn the qibla compass.</string>
	<key>UIBackgroundModes</key>
	<array><string>audio</string></array>
'''
    i=s.rindex('</dict>');s=s[:i]+add+s[i:]
s=s.replace('<string>armv7</string>','<string>arm64</string>');open(S+p,'w').write(s)
import plistlib;plistlib.load(open(S+p,'rb'))
p='ios/App/App/AppDelegate.swift';s=open(S+p).read()
if 'AVAudioSession' not in s:
    s=s.replace('import Capacitor\n','import Capacitor\nimport AVFoundation\n',1);m=re.search(r'didFinishLaunchingWithOptions[^{]*\{\n',s);assert m
    s=s[:m.end()]+'        // recitation goes on with the screen locked and with the silent switch on\n        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)\n'+s[m.end():]
    open(S+p,'w').write(s)
