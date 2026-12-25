// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'Night Patrol';

  @override
  String get menuIntro =>
      'Shake the furniture, shoo the ghosts, and make the house safe.';

  @override
  String get menuStart => 'Start patrol';

  @override
  String get menuLoading => 'Getting the house ready';

  @override
  String get sceneFailed => 'The house didn\'t open. Please try again.';

  @override
  String get menuRetry => 'Try again';

  @override
  String get menuSoundOn => 'Sound on';

  @override
  String get menuSoundOff => 'Sound off';

  @override
  String get menuLanguage => 'Language';

  @override
  String get health => 'Health';

  @override
  String get spirit => 'Spirit';

  @override
  String get sweep => 'Palm Broom';

  @override
  String get spiritSweep => 'Spirit Sweep';

  @override
  String get dodge => 'Dodge';

  @override
  String get leave => 'Menu';

  @override
  String get stick => 'Movement stick';

  @override
  String get goalPocong => 'Shoo the last pocong';

  @override
  String get goalBoss => 'Shoo the kuntilanak';

  @override
  String get bossName => 'Kuntilanak';

  @override
  String get bossComing => 'Someone in this room woke up';

  @override
  String get lowSpirit => 'Not enough spirit yet';

  @override
  String get popCoin => '+1 coin';

  @override
  String get popHeal => '+15 health';

  @override
  String get popEnergy => '+15 spirit';

  @override
  String get popPocong => 'Pocong!';

  @override
  String get popGrounded => 'Grounded!';

  @override
  String get popFloating => 'Floating';

  @override
  String get winTitle => 'The house is safe';

  @override
  String get loseTitle => 'Time for a rest';

  @override
  String get loseText =>
      'When the kuntilanak floats, use Spirit Sweep. Once she lands, sweep her.';

  @override
  String get again => 'Patrol again';

  @override
  String get home => 'Back to menu';

  @override
  String coinCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count coins',
      one: '1 coin',
    );
    return '$_temp0';
  }

  @override
  String goalProps(String n, String m) {
    return 'Furniture shaken $n/$m';
  }

  @override
  String winText(String n) {
    return 'The kuntilanak is gone. Coins collected: $n.';
  }
}
