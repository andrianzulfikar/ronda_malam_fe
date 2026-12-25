import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/services/logger.dart';
import '../../core/services/player_store.dart';
import '../../l10n/app_localizations.dart';
import '../menu/menu_panel.dart';
import 'scene_controller.dart';
import 'scene_strings.dart';
import 'scene_view.dart';

/// How long the room may take to load before the menu offers a retry.
const _loadLimit = Duration(seconds: 20);

/// The room stays loaded for the whole session; the menu lies on top of it.
class GameScreen extends ConsumerStatefulWidget {
  const GameScreen({super.key});

  @override
  ConsumerState<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends ConsumerState<GameScreen> {
  final _scene = SceneController();
  late final StreamSubscription<Map<String, dynamic>> _events;
  late final AppLifecycleListener _lifecycle;
  Timer? _loadTimer;
  int _attempt = 0;
  bool _menuOpen = true;
  String _speed = '';

  @override
  void initState() {
    super.initState();
    _events = _scene.events.listen(_onSceneEvent);
    _scene.status.addListener(_onStatus);
    _watchLoading();
    _lifecycle = AppLifecycleListener(
      onHide: () => _scene.send('pause', {'on': true}),
      onShow: () => _scene.send('pause', {'on': false}),
    );
    ref.listenManual(playerProvider.select((p) => p.sound), (_, _) => _setup());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _setup(); // Runs again when the language changes.
  }

  void _setup() => _scene.send('setup', {'strings': sceneStrings(AppLocalizations.of(context)), 'sound': ref.read(playerProvider).sound});

  void _onSceneEvent(Map<String, dynamic> event) {
    switch (event) {
      case {'type': 'end', 'won': final bool won, 'coins': final num coins}:
        ref.read(playerProvider.notifier).finishPatrol(won: won, coins: coins.toInt());
      case {'type': 'home'}:
        setState(() => _menuOpen = true);
      case {'type': 'fps', 'fps': final num fps, 'quality': final num quality}:
        AppLogger.instance.info('fps=$fps quality=$quality');
        if (!kReleaseMode) setState(() => _speed = '$fps fps, q$quality');
    }
  }

  void _onStatus() {
    if (_scene.status.value != SceneStatus.loading) _loadTimer?.cancel();
    setState(() {});
  }

  void _watchLoading() => _loadTimer = Timer(_loadLimit, () {
        AppLogger.instance.error('scene did not load in ${_loadLimit.inSeconds} s');
        _scene.fail();
      });

  void _retry() {
    _attempt++; // A new key, so the platform view is built again.
    _scene.reset();
    _setup();
    _watchLoading();
  }

  void _start() {
    _scene.send('start');
    setState(() => _menuOpen = false);
  }

  void _openMenu() {
    _scene.send('menu');
    setState(() => _menuOpen = true);
  }

  @override
  void dispose() {
    _loadTimer?.cancel();
    _lifecycle.dispose();
    _events.cancel();
    _scene.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: _menuOpen,
        onPopInvokedWithResult: (didPop, _) {
          if (!didPop) _openMenu();
        },
        child: Scaffold(
          body: Stack(fit: StackFit.expand, children: [
            KeyedSubtree(key: ValueKey(_attempt), child: ref.watch(sceneBuilderProvider)(_scene, interactive: !_menuOpen)),
            if (_menuOpen) MenuPanel(status: _scene.status.value, onStart: _start, onRetry: _retry),
            if (!kReleaseMode) Positioned(bottom: 2, left: 0, right: 0, child: IgnorePointer(child: Text(_speed, textAlign: TextAlign.center, style: const TextStyle(fontSize: 12)))),
          ]),
        ),
      );
}
