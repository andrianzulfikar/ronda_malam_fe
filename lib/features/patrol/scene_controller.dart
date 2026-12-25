import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';

import '../../core/services/logger.dart';

enum SceneStatus { loading, ready, failed }

/// JSON channel to the Three.js room (assets/scene/js/main.js).
/// Commands sent before the room says `ready` wait in order.
class SceneController {
  final _events = StreamController<Map<String, dynamic>>.broadcast();
  final _waiting = <String>[];
  void Function(String json)? _sink;

  final status = ValueNotifier(SceneStatus.loading);

  Stream<Map<String, dynamic>> get events => _events.stream;

  void send(String type, [Map<String, dynamic> data = const {}]) {
    final json = jsonEncode({'type': type, ...data});
    final sink = _sink;
    status.value == SceneStatus.ready && sink != null ? sink(json) : _waiting.add(json);
  }

  /// Called by the platform view that hosts the room.
  void attach(void Function(String json) sink) => _sink = sink;

  /// The room did not open. A late `ready` still counts.
  void fail() {
    if (status.value == SceneStatus.loading) status.value = SceneStatus.failed;
  }

  /// Forgets the failed room, before a new one is attached.
  void reset() {
    _sink = null;
    _waiting.clear();
    status.value = SceneStatus.loading;
  }

  void receive(String raw) {
    final Map<String, dynamic> message;
    try {
      message = jsonDecode(raw) as Map<String, dynamic>;
    } catch (e, stack) {
      AppLogger.instance.warning('unreadable message from the scene', e, stack);
      return;
    }
    switch (message['type']) {
      case 'ready':
        _waiting.forEach(_sink ?? (_) {});
        _waiting.clear();
        status.value = SceneStatus.ready;
      case 'error':
        AppLogger.instance.error('scene: ${message['message']}', null, StackTrace.fromString('${message['stack']}'));
        fail();
    }
    _events.add(message);
  }

  void dispose() {
    _events.close();
    status.dispose();
  }
}
