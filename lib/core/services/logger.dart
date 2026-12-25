import 'dart:developer' as developer;

import 'package:flutter/foundation.dart';

import '../widgets/app_versions.dart';

enum LogLevel { debug, info, warning, error }

/// The only place that writes logs. Never pass personal data to it.
class AppLogger {
  AppLogger._();
  static final instance = AppLogger._();

  /// Receives warnings and errors. Phase 3 connects the error service here.
  void Function(LogLevel level, String message, Object? error, StackTrace? stack)? sink;

  void debug(String message) {
    if (kDebugMode) _write(LogLevel.debug, message);
  }

  void info(String message) => _write(LogLevel.info, message);
  void warning(String message, [Object? error, StackTrace? stack]) => _write(LogLevel.warning, message, error, stack);
  void error(String message, [Object? error, StackTrace? stack]) => _write(LogLevel.error, message, error, stack);

  void _write(LogLevel level, String message, [Object? error, StackTrace? stack]) {
    developer.log('[${level.name}] $kAppVersionLabel $message', name: 'ronda', error: error, stackTrace: stack);
    if (kDebugMode && level != LogLevel.debug) debugPrint('ronda [${level.name}] $message ${error ?? ''}');
    if (level.index >= LogLevel.warning.index) sink?.call(level, message, error, stack);
  }
}
