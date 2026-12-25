import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app/app.dart';
import 'core/services/logger.dart';
import 'core/services/player_store.dart';

void main() => runZonedGuarded(_run, (e, stack) => AppLogger.instance.error('uncaught', e, stack));

Future<void> _run() async {
  final binding = WidgetsFlutterBinding.ensureInitialized();
  FlutterError.onError = (details) {
    FlutterError.presentError(details);
    AppLogger.instance.error('flutter', details.exception, details.stack);
  };
  PlatformDispatcher.instance.onError = (e, stack) {
    AppLogger.instance.error('platform', e, stack);
    return true;
  };
  if (kIsWeb) binding.ensureSemantics();
  await SystemChrome.setPreferredOrientations([DeviceOrientation.landscapeLeft, DeviceOrientation.landscapeRight]);
  await SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
  final prefs = await SharedPreferences.getInstance();
  final player = await loadPlayer(prefs);
  runApp(ProviderScope(
    overrides: [sharedPreferencesProvider.overrideWithValue(prefs), initialPlayerProvider.overrideWithValue(player)],
    child: const RondaMalamApp(),
  ));
}
