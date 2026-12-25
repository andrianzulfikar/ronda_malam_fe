import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/services/player_store.dart';
import '../core/theme/app_theme.dart';
import '../features/patrol/game_screen.dart';
import '../l10n/app_localizations.dart';

class RondaMalamApp extends ConsumerWidget {
  const RondaMalamApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final language = ref.watch(playerProvider.select((p) => p.language));
    return MaterialApp(
      onGenerateTitle: (context) => AppLocalizations.of(context).appTitle,
      debugShowCheckedModeBanner: false,
      theme: buildAppTheme(),
      locale: language == null ? null : Locale(language),
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      supportedLocales: AppLocalizations.supportedLocales,
      home: const GameScreen(),
    );
  }
}
