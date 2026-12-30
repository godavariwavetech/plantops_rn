// Phone features used by the app: camera, GPS, sharing, printing, voice and screen lock.
// iOS counterpart of android/app/src/main/java/com/plantops/PlantNative.kt: same names, same results.
#import <AVFoundation/AVFoundation.h>
#import <CoreLocation/CoreLocation.h>
#import <LocalAuthentication/LocalAuthentication.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTUtils.h>
#import <UIKit/UIKit.h>

static NSString *const kLockKey = @"plantops.lock";

@interface PlantNative : NSObject <RCTBridgeModule, UIImagePickerControllerDelegate, UINavigationControllerDelegate, CLLocationManagerDelegate>
@end

@implementation PlantNative {
  RCTPromiseResolveBlock _photo;
  NSMutableArray<RCTPromiseResolveBlock> *_locationWaiting;
  CLLocationManager *_locationManager;
  AVSpeechSynthesizer *_speech;
}

RCT_EXPORT_MODULE()

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (dispatch_queue_t)methodQueue
{
  return dispatch_get_main_queue();
}

static NSString *DocumentsPath(void)
{
  return NSSearchPathForDirectoriesInDomains(NSDocumentDirectory, NSUserDomainMask, YES).firstObject;
}

// The app's folder moves when the app is updated, so the JS side rebuilds saved photo paths from this.
- (NSDictionary *)constantsToExport
{
  return @{@"documentsUri" : [NSURL fileURLWithPath:DocumentsPath() isDirectory:YES].absoluteString};
}

#pragma mark - Sharing and printing

- (void)share:(NSArray *)items subject:(NSString *)subject
{
  UIViewController *top = RCTPresentedViewController();
  if (!top) {
    return;
  }
  UIActivityViewController *sheet = [[UIActivityViewController alloc] initWithActivityItems:items applicationActivities:nil];
  [sheet setValue:subject forKey:@"subject"];
  sheet.popoverPresentationController.sourceView = top.view;
  sheet.popoverPresentationController.sourceRect = CGRectMake(CGRectGetMidX(top.view.bounds), CGRectGetMidY(top.view.bounds), 0, 0);
  [top presentViewController:sheet animated:YES completion:nil];
}

RCT_EXPORT_METHOD(shareText : (NSString *)title text : (NSString *)text)
{
  [self share:@[ text ] subject:title];
}

RCT_EXPORT_METHOD(shareCsv : (NSString *)name content : (NSString *)content)
{
  NSRegularExpression *unsafe = [NSRegularExpression regularExpressionWithPattern:@"[^A-Za-z0-9._-]" options:0 error:nil];
  NSString *safe = [unsafe stringByReplacingMatchesInString:name options:0 range:NSMakeRange(0, name.length) withTemplate:@"_"];
  NSString *path = [NSTemporaryDirectory() stringByAppendingPathComponent:safe];
  // The byte-order mark makes Excel read the file as UTF-8.
  NSString *body = [@"\uFEFF" stringByAppendingString:content];
  if ([body writeToFile:path atomically:YES encoding:NSUTF8StringEncoding error:nil]) {
    [self share:@[ [NSURL fileURLWithPath:path] ] subject:safe];
  }
}

RCT_EXPORT_METHOD(printHtml : (NSString *)title html : (NSString *)html)
{
  // The caller closes its sheet just before this; wait for that to finish.
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(0.6 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
    UIPrintInteractionController *printer = UIPrintInteractionController.sharedPrintController;
    UIPrintInfo *info = [UIPrintInfo printInfo];
    info.jobName = title;
    info.outputType = UIPrintInfoOutputGeneral;
    printer.printInfo = info;
    printer.printFormatter = [[UIMarkupTextPrintFormatter alloc] initWithMarkupText:html];
    [printer presentAnimated:YES completionHandler:nil];
  });
}

#pragma mark - Voice

RCT_EXPORT_METHOD(speak : (NSString *)text lang : (NSString *)lang)
{
  AVSpeechSynthesisVoice *voice = [AVSpeechSynthesisVoice voiceWithLanguage:[lang stringByAppendingString:@"-IN"]];
  if (!voice) {
    UIAlertController *alert = [UIAlertController alertControllerWithTitle:nil
                                                                   message:@"Voice for this language is not installed on the phone"
                                                            preferredStyle:UIAlertControllerStyleAlert];
    [alert addAction:[UIAlertAction actionWithTitle:@"OK" style:UIAlertActionStyleDefault handler:nil]];
    [RCTPresentedViewController() presentViewController:alert animated:YES completion:nil];
    return;
  }
  if (!_speech) {
    _speech = [AVSpeechSynthesizer new];
  }
  // Without this, speech is silent when the ring switch is off.
  [AVAudioSession.sharedInstance setCategory:AVAudioSessionCategoryPlayback error:nil];
  [_speech stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
  AVSpeechUtterance *utterance = [AVSpeechUtterance speechUtteranceWithString:text];
  utterance.voice = voice;
  [_speech speakUtterance:utterance];
}

#pragma mark - Camera

RCT_EXPORT_METHOD(takePhoto : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)reject)
{
  UIViewController *top = RCTPresentedViewController();
  if (!top || ![UIImagePickerController isSourceTypeAvailable:UIImagePickerControllerSourceTypeCamera]) {
    resolve(nil);
    return;
  }
  if (_photo) {
    _photo(nil);
  }
  _photo = resolve;
  UIImagePickerController *camera = [UIImagePickerController new];
  camera.sourceType = UIImagePickerControllerSourceTypeCamera;
  camera.delegate = self;
  camera.modalPresentationStyle = UIModalPresentationFullScreen;
  [top presentViewController:camera animated:YES completion:nil];
}

- (void)finishPhoto:(UIImagePickerController *)picker uri:(NSString *)uri
{
  RCTPromiseResolveBlock done = _photo;
  _photo = nil;
  [picker dismissViewControllerAnimated:YES
                             completion:^{
                               if (done) {
                                 done(uri);
                               }
                             }];
}

- (void)imagePickerControllerDidCancel:(UIImagePickerController *)picker
{
  [self finishPhoto:picker uri:nil];
}

// Shrinks and straightens the camera image and keeps it in app storage.
- (void)imagePickerController:(UIImagePickerController *)picker didFinishPickingMediaWithInfo:(NSDictionary<UIImagePickerControllerInfoKey, id> *)info
{
  UIImage *image = info[UIImagePickerControllerOriginalImage];
  if (!image) {
    [self finishPhoto:picker uri:nil];
    return;
  }
  CGFloat scale = MIN(1, 1200 / MAX(image.size.width, image.size.height));
  CGSize size = CGSizeMake(floor(image.size.width * scale), floor(image.size.height * scale));
  UIGraphicsImageRendererFormat *format = [UIGraphicsImageRendererFormat defaultFormat];
  format.scale = 1;
  UIImage *small = [[[UIGraphicsImageRenderer alloc] initWithSize:size format:format] imageWithActions:^(UIGraphicsImageRendererContext *context) {
    [image drawInRect:CGRectMake(0, 0, size.width, size.height)];
  }];
  NSString *name = [NSString stringWithFormat:@"photo-%lld.jpg", (long long)(NSDate.date.timeIntervalSince1970 * 1000)];
  NSURL *url = [NSURL fileURLWithPath:[DocumentsPath() stringByAppendingPathComponent:name]];
  BOOL saved = [UIImageJPEGRepresentation(small, 0.75) writeToURL:url atomically:YES];
  [self finishPhoto:picker uri:saved ? url.absoluteString : nil];
}

#pragma mark - Files

RCT_EXPORT_METHOD(readText : (NSString *)uri resolve : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)reject)
{
  NSURL *url = [NSURL URLWithString:uri];
  NSData *data = url ? [NSData dataWithContentsOfURL:url] : nil;
  if (!data) {
    reject(@"read", @"Could not read the file", nil);
    return;
  }
  if (data.length > 1000000) {
    reject(@"size", @"That file is too large", nil);
    return;
  }
  NSString *text = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
  if (!text) {
    reject(@"read", @"Could not read the file", nil);
    return;
  }
  if ([text hasPrefix:@"\uFEFF"]) {
    text = [text substringFromIndex:1];
  }
  resolve(text);
}

#pragma mark - Location

RCT_EXPORT_METHOD(getLocation : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)reject)
{
  if (_locationWaiting.count) {
    [_locationWaiting addObject:resolve];
    return;
  }
  _locationWaiting = [NSMutableArray arrayWithObject:resolve];
  _locationManager = [CLLocationManager new];
  _locationManager.desiredAccuracy = kCLLocationAccuracyBest;
  // Calls locationManagerDidChangeAuthorization straight away, which carries on from there.
  _locationManager.delegate = self;
}

- (void)finishLocation:(CLLocation *)location
{
  NSArray<RCTPromiseResolveBlock> *waiting = _locationWaiting;
  _locationWaiting = nil;
  _locationManager.delegate = nil;
  _locationManager = nil;
  NSDictionary *result = location ? @{
    @"lat" : @(location.coordinate.latitude),
    @"lng" : @(location.coordinate.longitude),
    @"acc" : @(round(location.horizontalAccuracy)),
  }
                                  : nil;
  for (RCTPromiseResolveBlock resolve in waiting) {
    resolve(result);
  }
}

- (void)locationManagerDidChangeAuthorization:(CLLocationManager *)manager
{
  switch (manager.authorizationStatus) {
    case kCLAuthorizationStatusNotDetermined:
      [manager requestWhenInUseAuthorization];
      break;
    case kCLAuthorizationStatusAuthorizedWhenInUse:
    case kCLAuthorizationStatusAuthorizedAlways: {
      [manager requestLocation];
      // Give up after 12 seconds, as on Android.
      __weak PlantNative *weakSelf = self;
      dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 12 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{
        PlantNative *me = weakSelf;
        if (me && me->_locationManager == manager) {
          [me finishLocation:nil];
        }
      });
      break;
    }
    default:
      [self finishLocation:nil];
  }
}

- (void)locationManager:(CLLocationManager *)manager didUpdateLocations:(NSArray<CLLocation *> *)locations
{
  [self finishLocation:locations.lastObject];
}

- (void)locationManager:(CLLocationManager *)manager didFailWithError:(NSError *)error
{
  [self finishLocation:nil];
}

#pragma mark - App lock

static BOOL DeviceIsSecure(void)
{
  return [[LAContext new] canEvaluatePolicy:LAPolicyDeviceOwnerAuthentication error:nil];
}

RCT_EXPORT_METHOD(getLock : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)reject)
{
  resolve(@([NSUserDefaults.standardUserDefaults boolForKey:kLockKey] && DeviceIsSecure()));
}

RCT_EXPORT_METHOD(setLock : (BOOL)on resolve : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)reject)
{
  if (on && !DeviceIsSecure()) {
    resolve(@NO);
    return;
  }
  [NSUserDefaults.standardUserDefaults setBool:on forKey:kLockKey];
  resolve(@YES);
}

RCT_EXPORT_METHOD(unlock : (RCTPromiseResolveBlock)resolve reject : (RCTPromiseRejectBlock)reject)
{
  if (!DeviceIsSecure()) {
    resolve(@YES);
    return;
  }
  [[LAContext new] evaluatePolicy:LAPolicyDeviceOwnerAuthentication
                  localizedReason:@"Confirm it is you"
                            reply:^(BOOL success, NSError *error) {
                              resolve(@(success));
                            }];
}

@end
