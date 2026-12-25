import 'package:flutter/widgets.dart';

import 'scene_controller.dart';

class PlatformScene extends StatelessWidget {
  const PlatformScene({super.key, required this.controller, required this.interactive});
  final SceneController controller;
  final bool interactive;

  @override
  Widget build(BuildContext context) => const SizedBox.expand();
}
