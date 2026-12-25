import 'dart:js_interop';
import 'dart:js_interop_unsafe';
import 'dart:ui_web' as ui_web;

import 'package:flutter/widgets.dart';
import 'package:web/web.dart' as web;

import 'scene_controller.dart';

/// Web: the room runs in a same-origin iframe and talks through postMessage.
class PlatformScene extends StatefulWidget {
  const PlatformScene({super.key, required this.controller, required this.interactive});
  final SceneController controller;
  final bool interactive;

  @override
  State<PlatformScene> createState() => _PlatformSceneState();
}

class _PlatformSceneState extends State<PlatformScene> {
  static int _count = 0;
  final _viewType = 'ronda-scene-${_count++}';
  final _frame = web.HTMLIFrameElement();
  late final JSFunction _listener = _onMessage.toJS;

  void _onMessage(web.MessageEvent e) {
    if (e.source != _frame.contentWindow || e.origin != web.window.location.origin) return;
    final data = e.data;
    if (data == null || !data.isA<JSObject>()) return;
    final raw = (data as JSObject).getProperty<JSAny?>('rondaScene'.toJS);
    if (raw != null && raw.isA<JSString>()) widget.controller.receive((raw as JSString).toDart);
  }

  @override
  void initState() {
    super.initState();
    _frame
      ..src = 'assets/assets/scene/index.html'
      ..title = 'Ronda Malam'
      ..allow = 'autoplay'
      ..style.border = '0'
      ..style.width = '100%'
      ..style.height = '100%';
    _applyInteractive();
    ui_web.platformViewRegistry.registerViewFactory(_viewType, (int _) => _frame);
    web.window.addEventListener('message', _listener);
    widget.controller.attach((json) {
      final message = JSObject()..setProperty('rondaCommand'.toJS, json.toJS);
      _frame.contentWindow?.postMessage(message, web.window.location.origin.toJS);
    });
  }

  @override
  void didUpdateWidget(PlatformScene old) {
    super.didUpdateWidget(old);
    _applyInteractive();
  }

  void _applyInteractive() {
    _frame.style.pointerEvents = widget.interactive ? 'auto' : 'none';
    // Keyboard focus follows the visible layer: the room, or the Flutter menu.
    widget.interactive ? _frame.contentWindow?.focus() : _frame.blur();
  }

  @override
  void dispose() {
    web.window.removeEventListener('message', _listener);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => HtmlElementView(viewType: _viewType);
}
