import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/services/player_store.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/app_versions.dart';
import '../../l10n/app_localizations.dart';
import '../patrol/scene_controller.dart';

/// Start menu, shown on top of the idle room.
class MenuPanel extends ConsumerWidget {
  const MenuPanel({super.key, required this.status, required this.onStart, required this.onRetry});
  final SceneStatus status;
  final VoidCallback onStart;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = AppLocalizations.of(context), player = ref.watch(playerProvider), save = ref.read(playerProvider.notifier);
    final (action, onAction) = switch (status) {
      SceneStatus.loading => (l.menuLoading, null),
      SceneStatus.ready => (l.menuStart, onStart),
      SceneStatus.failed => (l.menuRetry, onRetry),
    };
    return DecoratedBox(
      decoration: const BoxDecoration(gradient: LinearGradient(colors: [Color(0xF205100F), Color(0x9905100F), Color(0x0005100F)])),
      child: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
            child: Align(
              alignment: Alignment.centerLeft,
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 440),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Semantics(header: true, child: Text(l.appTitle, style: const TextStyle(fontFamily: 'BowlbyOne', fontSize: 40, height: 1.1))),
                    const SizedBox(height: 8),
                    Text(l.menuIntro, style: const TextStyle(fontSize: 17, height: 1.4)),
                    const SizedBox(height: 20),
                    if (status == SceneStatus.failed) ...[
                      Semantics(liveRegion: true, child: Text(l.sceneFailed, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800))),
                      const SizedBox(height: 12),
                    ],
                    FilledButton(onPressed: onAction, child: Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: Text(action))),
                    const SizedBox(height: 16),
                    Wrap(spacing: 10, runSpacing: 10, children: [
                      Semantics(
                        label: l.menuLanguage,
                        container: true,
                        child: Wrap(spacing: 10, runSpacing: 10, children: [
                          for (final (code, name) in const [('id', 'Indonesia'), ('en', 'English')])
                            _Choice(label: name, selected: l.localeName == code, onPressed: () => save.setLanguage(code)),
                        ]),
                      ),
                      OutlinedButton(onPressed: save.toggleSound, child: Text(player.sound ? l.menuSoundOn : l.menuSoundOff)),
                    ]),
                    const SizedBox(height: 16),
                    Text('${l.coinCount(player.coins)}  $kAppVersionLabel', style: const TextStyle(fontSize: 14)),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Choice extends StatelessWidget {
  const _Choice({required this.label, required this.selected, required this.onPressed});
  final String label;
  final bool selected;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => Semantics(
        selected: selected,
        child: OutlinedButton(
          onPressed: onPressed,
          style: selected ? OutlinedButton.styleFrom(backgroundColor: AppColors.brass, foregroundColor: AppColors.onBrass) : null,
          child: Text(label),
        ),
      );
}
