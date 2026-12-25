import 'dart:async';
import 'dart:io';

import 'package:flutter/services.dart';

import '../../core/services/logger.dart';

/// Serves assets/scene/ on 127.0.0.1, because ES modules and fetch() do not
/// work from file:// in the Android WebView.
class SceneServer {
  static Future<Uri>? _uri;
  static const _types = {
    'html': 'text/html; charset=utf-8',
    'js': 'text/javascript; charset=utf-8',
    'glb': 'model/gltf-binary',
    'mp3': 'audio/mpeg',
    'ttf': 'font/ttf',
  };

  static Future<Uri> start() async {
    try {
      return await (_uri ??= _bind());
    } catch (_) {
      _uri = null; // Lets a retry bind again.
      rethrow;
    }
  }

  static Future<Uri> _bind() async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    server.listen((request) => unawaited(_answer(request)));
    return Uri.parse('http://127.0.0.1:${server.port}/index.html');
  }

  static Future<void> _answer(HttpRequest request) async {
    final path = request.uri.path, response = request.response;
    try {
      final type = _types[path.split('.').last];
      if (type == null || path.contains('..') || path.contains('%')) {
        response.statusCode = HttpStatus.notFound;
      } else {
        final data = await rootBundle.load('assets/scene$path');
        response.headers
          ..set(HttpHeaders.contentTypeHeader, type)
          ..set(HttpHeaders.cacheControlHeader, 'no-store');
        response.add(data.buffer.asUint8List(data.offsetInBytes, data.lengthInBytes));
      }
    } catch (e, stack) {
      AppLogger.instance.error('scene file $path could not be served', e, stack);
      response.statusCode = HttpStatus.notFound;
    }
    await response.close().catchError((Object e) => AppLogger.instance.debug('scene request closed early: $e'));
  }
}
