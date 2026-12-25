import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'scene_controller.dart';
import 'scene_view_stub.dart'
    if (dart.library.js_interop) 'scene_view_web.dart'
    if (dart.library.io) 'scene_view_mobile.dart' as platform;

typedef SceneBuilder = Widget Function(SceneController controller, {required bool interactive});

/// Widget tests replace this, because they have no WebView.
final sceneBuilderProvider = Provider<SceneBuilder>((ref) => (controller, {required interactive}) => SceneView(controller: controller, interactive: interactive));

/// The 3D room. [interactive] is false while Flutter widgets lie on top of it.
class SceneView extends StatelessWidget {
  const SceneView({super.key, required this.controller, required this.interactive});
  final SceneController controller;
  final bool interactive;

  @override
  Widget build(BuildContext context) => platform.PlatformScene(controller: controller, interactive: interactive);
}
