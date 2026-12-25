import '../../l10n/app_localizations.dart';

/// Texts the Three.js room shows. The ARB files stay the only source;
/// `{n}` and `{m}` are filled in by the room.
Map<String, String> sceneStrings(AppLocalizations l) => {
      'locale': l.localeName,
      'health': l.health,
      'spirit': l.spirit,
      'sweep': l.sweep,
      'spiritSweep': l.spiritSweep,
      'dodge': l.dodge,
      'leave': l.leave,
      'stick': l.stick,
      'goalProps': l.goalProps('{n}', '{m}'),
      'goalPocong': l.goalPocong,
      'goalBoss': l.goalBoss,
      'bossName': l.bossName,
      'bossComing': l.bossComing,
      'lowSpirit': l.lowSpirit,
      'popCoin': l.popCoin,
      'popHeal': l.popHeal,
      'popEnergy': l.popEnergy,
      'popPocong': l.popPocong,
      'popGrounded': l.popGrounded,
      'popFloating': l.popFloating,
      'winTitle': l.winTitle,
      'winText': l.winText('{n}'),
      'loseTitle': l.loseTitle,
      'loseText': l.loseText,
      'again': l.again,
      'home': l.home,
    };
