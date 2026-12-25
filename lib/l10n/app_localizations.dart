import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_id.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('id'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In id, this message translates to:
  /// **'Ronda Malam'**
  String get appTitle;

  /// No description provided for @menuIntro.
  ///
  /// In id, this message translates to:
  /// **'Goyang perabotnya, usir hantunya, lalu amankan rumahnya.'**
  String get menuIntro;

  /// No description provided for @menuStart.
  ///
  /// In id, this message translates to:
  /// **'Mulai ronda'**
  String get menuStart;

  /// No description provided for @menuLoading.
  ///
  /// In id, this message translates to:
  /// **'Menyiapkan rumah'**
  String get menuLoading;

  /// No description provided for @sceneFailed.
  ///
  /// In id, this message translates to:
  /// **'Rumahnya gagal dibuka. Coba lagi, ya.'**
  String get sceneFailed;

  /// No description provided for @menuRetry.
  ///
  /// In id, this message translates to:
  /// **'Coba lagi'**
  String get menuRetry;

  /// No description provided for @menuSoundOn.
  ///
  /// In id, this message translates to:
  /// **'Suara nyala'**
  String get menuSoundOn;

  /// No description provided for @menuSoundOff.
  ///
  /// In id, this message translates to:
  /// **'Suara mati'**
  String get menuSoundOff;

  /// No description provided for @menuLanguage.
  ///
  /// In id, this message translates to:
  /// **'Bahasa'**
  String get menuLanguage;

  /// No description provided for @health.
  ///
  /// In id, this message translates to:
  /// **'Nyawa'**
  String get health;

  /// No description provided for @spirit.
  ///
  /// In id, this message translates to:
  /// **'Sukma'**
  String get spirit;

  /// No description provided for @sweep.
  ///
  /// In id, this message translates to:
  /// **'Sapu Lidi'**
  String get sweep;

  /// No description provided for @spiritSweep.
  ///
  /// In id, this message translates to:
  /// **'Sapu Sukma'**
  String get spiritSweep;

  /// No description provided for @dodge.
  ///
  /// In id, this message translates to:
  /// **'Hindar'**
  String get dodge;

  /// No description provided for @leave.
  ///
  /// In id, this message translates to:
  /// **'Menu'**
  String get leave;

  /// No description provided for @stick.
  ///
  /// In id, this message translates to:
  /// **'Tuas untuk bergerak'**
  String get stick;

  /// No description provided for @goalPocong.
  ///
  /// In id, this message translates to:
  /// **'Usir pocong yang tersisa'**
  String get goalPocong;

  /// No description provided for @goalBoss.
  ///
  /// In id, this message translates to:
  /// **'Usir kuntilanak'**
  String get goalBoss;

  /// No description provided for @bossName.
  ///
  /// In id, this message translates to:
  /// **'Kuntilanak'**
  String get bossName;

  /// No description provided for @bossComing.
  ///
  /// In id, this message translates to:
  /// **'Penunggu kamar datang'**
  String get bossComing;

  /// No description provided for @lowSpirit.
  ///
  /// In id, this message translates to:
  /// **'Sukma belum cukup'**
  String get lowSpirit;

  /// No description provided for @popCoin.
  ///
  /// In id, this message translates to:
  /// **'+1 koin'**
  String get popCoin;

  /// No description provided for @popHeal.
  ///
  /// In id, this message translates to:
  /// **'+15 nyawa'**
  String get popHeal;

  /// No description provided for @popEnergy.
  ///
  /// In id, this message translates to:
  /// **'+15 sukma'**
  String get popEnergy;

  /// No description provided for @popPocong.
  ///
  /// In id, this message translates to:
  /// **'Pocong!'**
  String get popPocong;

  /// No description provided for @popGrounded.
  ///
  /// In id, this message translates to:
  /// **'Jatuh!'**
  String get popGrounded;

  /// No description provided for @popFloating.
  ///
  /// In id, this message translates to:
  /// **'Melayang'**
  String get popFloating;

  /// No description provided for @winTitle.
  ///
  /// In id, this message translates to:
  /// **'Rumah aman'**
  String get winTitle;

  /// No description provided for @loseTitle.
  ///
  /// In id, this message translates to:
  /// **'Istirahat dulu'**
  String get loseTitle;

  /// No description provided for @loseText.
  ///
  /// In id, this message translates to:
  /// **'Saat kuntilanak melayang, pakai Sapu Sukma. Setelah ia jatuh, baru sapu.'**
  String get loseText;

  /// No description provided for @again.
  ///
  /// In id, this message translates to:
  /// **'Ronda lagi'**
  String get again;

  /// No description provided for @home.
  ///
  /// In id, this message translates to:
  /// **'Ke menu'**
  String get home;

  /// No description provided for @coinCount.
  ///
  /// In id, this message translates to:
  /// **'{count} koin'**
  String coinCount(int count);

  /// No description provided for @goalProps.
  ///
  /// In id, this message translates to:
  /// **'Perabot digoyang {n}/{m}'**
  String goalProps(String n, String m);

  /// No description provided for @winText.
  ///
  /// In id, this message translates to:
  /// **'Kuntilanaknya pergi. Koin terkumpul: {n}.'**
  String winText(String n);
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'id'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppLocalizationsEn();
    case 'id':
      return AppLocalizationsId();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
