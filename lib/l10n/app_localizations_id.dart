// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Indonesian (`id`).
class AppLocalizationsId extends AppLocalizations {
  AppLocalizationsId([String locale = 'id']) : super(locale);

  @override
  String get appTitle => 'Ronda Malam';

  @override
  String get menuIntro =>
      'Goyang perabotnya, usir hantunya, lalu amankan rumahnya.';

  @override
  String get menuStart => 'Mulai ronda';

  @override
  String get menuLoading => 'Menyiapkan rumah';

  @override
  String get sceneFailed => 'Rumahnya gagal dibuka. Coba lagi, ya.';

  @override
  String get menuRetry => 'Coba lagi';

  @override
  String get menuSoundOn => 'Suara nyala';

  @override
  String get menuSoundOff => 'Suara mati';

  @override
  String get menuLanguage => 'Bahasa';

  @override
  String get health => 'Nyawa';

  @override
  String get spirit => 'Sukma';

  @override
  String get sweep => 'Sapu Lidi';

  @override
  String get spiritSweep => 'Sapu Sukma';

  @override
  String get dodge => 'Hindar';

  @override
  String get leave => 'Menu';

  @override
  String get stick => 'Tuas untuk bergerak';

  @override
  String get goalPocong => 'Usir pocong yang tersisa';

  @override
  String get goalBoss => 'Usir kuntilanak';

  @override
  String get bossName => 'Kuntilanak';

  @override
  String get bossComing => 'Penunggu kamar datang';

  @override
  String get lowSpirit => 'Sukma belum cukup';

  @override
  String get popCoin => '+1 koin';

  @override
  String get popHeal => '+15 nyawa';

  @override
  String get popEnergy => '+15 sukma';

  @override
  String get popPocong => 'Pocong!';

  @override
  String get popGrounded => 'Jatuh!';

  @override
  String get popFloating => 'Melayang';

  @override
  String get winTitle => 'Rumah aman';

  @override
  String get loseTitle => 'Istirahat dulu';

  @override
  String get loseText =>
      'Saat kuntilanak melayang, pakai Sapu Sukma. Setelah ia jatuh, baru sapu.';

  @override
  String get again => 'Ronda lagi';

  @override
  String get home => 'Ke menu';

  @override
  String coinCount(int count) {
    return '$count koin';
  }

  @override
  String goalProps(String n, String m) {
    return 'Perabot digoyang $n/$m';
  }

  @override
  String winText(String n) {
    return 'Kuntilanaknya pergi. Koin terkumpul: $n.';
  }
}
