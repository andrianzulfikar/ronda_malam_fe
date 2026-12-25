import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

import '../../core/services/logger.dart';
import '../../core/theme/app_theme.dart';
import 'scene_controller.dart';
import 'scene_server.dart';

/// Android: the room runs in a WebView.
class PlatformScene extends StatefulWidget {
  const PlatformScene({super.key, required this.controller, required this.interactive});
  final SceneController controller;
  final bool interactive;

  @override
  State<PlatformScene> createState() => _PlatformSceneState();
}

class _PlatformSceneState extends State<PlatformScene> {
  final _web = WebViewController();

  @override
  void initState() {
    super.initState();
    unawaited(_open());
  }

  Future<void> _open() async {
    try {
      final home = await SceneServer.start();
      await _web.setJavaScriptMode(JavaScriptMode.unrestricted);
      await _web.setBackgroundColor(AppColors.night);
      await _web.setNavigationDelegate(NavigationDelegate(
        // The room never leaves its own local address.
        onNavigationRequest: (r) => Uri.parse(r.url).origin == home.origin ? NavigationDecision.navigate : NavigationDecision.prevent,
      ));
      await _web.addJavaScriptChannel('RondaBridge', onMessageReceived: (m) {
        if (mounted) widget.controller.receive(m.message);
      });
      final platform = _web.platform;
      if (platform is AndroidWebViewController) await platform.setMediaPlaybackRequiresUserGesture(false);
      if (!mounted) return;
      widget.controller.attach((json) => unawaited(_web.runJavaScript('window.rondaCommand($json)')));
      await _web.loadRequest(home);
    } catch (e, stack) {
      AppLogger.instance.error('scene could not open', e, stack);
      if (mounted) widget.controller.fail();
    }
  }

  @override
  Widget build(BuildContext context) => IgnorePointer(ignoring: !widget.interactive, child: WebViewWidget(controller: _web));
}
