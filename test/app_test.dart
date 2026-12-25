import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ronda_malam_fe/app/app.dart';
import 'package:ronda_malam_fe/core/services/player_store.dart';
import 'package:ronda_malam_fe/core/widgets/app_versions.dart';
import 'package:ronda_malam_fe/features/patrol/scene_controller.dart';
import 'package:ronda_malam_fe/features/patrol/scene_strings.dart';
import 'package:ronda_malam_fe/features/patrol/scene_view.dart';
import 'package:ronda_malam_fe/l10n/app_localizations.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Stands in for the 3D room and answers `ready` unless [opens] is false.
class FakeScene extends StatefulWidget {
  const FakeScene(this.controller, {super.key, required this.opens});
  final SceneController controller;
  final bool Function() opens;

  @override
  State<FakeScene> createState() => _FakeSceneState();
}

class _FakeSceneState extends State<FakeScene> {
  @override
  void initState() {
    super.initState();
    if (widget.opens()) scheduleMicrotask(() => widget.controller.receive('{"type":"ready"}'));
  }

  @override
  Widget build(BuildContext context) => const SizedBox.expand();
}

bool _always() => true;

Future<SharedPreferences> pumpApp(WidgetTester tester, {bool Function() opens = _always, PlayerData player = const PlayerData(language: 'id')}) async {
  SharedPreferences.setMockInitialValues({});
  final prefs = await SharedPreferences.getInstance();
  await tester.pumpWidget(ProviderScope(
    overrides: [
      sceneBuilderProvider.overrideWithValue((controller, {required interactive}) => FakeScene(controller, opens: opens)),
      sharedPreferencesProvider.overrideWithValue(prefs), initialPlayerProvider.overrideWithValue(player)],
    child: const RondaMalamApp(),
  ));
  await tester.pumpAndSettle();
  return prefs;
}

Map<String, dynamic> arb(String code) => jsonDecode(File('lib/l10n/app_$code.arb').readAsStringSync()) as Map<String, dynamic>;

void main() {
  // Real fonts, so text takes the same room as on a phone.
  setUpAll(() async {
    for (final (family, files) in const [('BowlbyOne', ['BowlbyOne-Regular']), ('Figtree', ['Figtree-Regular', 'Figtree-ExtraBold'])]) {
      final loader = FontLoader(family);
      for (final file in files) {
        loader.addFont(rootBundle.load('assets/scene/fonts/$file.ttf'));
      }
      await loader.load();
    }
  });

  test('both languages have the same keys and no empty text', () {
    Set<String> keys(String code) => arb(code).keys.where((k) => !k.startsWith('@')).toSet();
    expect(keys('en'), keys('id'));
    for (final code in ['id', 'en']) {
      expect(arb(code).values.whereType<String>().where((v) => v.trim().isEmpty), isEmpty);
    }
  });

  test('every text the room asks for is sent, with its placeholders', () {
    final room = File('assets/scene/index.html').readAsStringSync() + File('assets/scene/js/main.js').readAsStringSync();
    final asked = {
      ...RegExp(r'data-(?:text|label)="(\w+)"').allMatches(room).map((m) => m[1]!),
      ...RegExp(r"(?:text|say)\('(\w+)'").allMatches(room).map((m) => m[1]!),
      ...RegExp(r"'(pop\w+)'").allMatches(room).map((m) => m[1]!),
    };
    for (final locale in AppLocalizations.supportedLocales) {
      final sent = sceneStrings(lookupAppLocalizations(locale));
      expect(sent.keys, containsAll(asked));
      expect(sent['goalProps'], allOf(contains('{n}'), contains('{m}')));
      expect(sent['winText'], contains('{n}'));
    }
  });

  test('the version label matches pubspec.yaml', () {
    final version = RegExp(r'^version: ([\d.]+)\+', multiLine: true).firstMatch(File('pubspec.yaml').readAsStringSync())![1];
    expect(kAppVersionLabel, 'v$version');
  });

  test('commands wait until the room is ready, then arrive in order', () {
    final scene = SceneController(), sent = <String>[];
    addTearDown(scene.dispose);
    scene.send('setup');
    scene.attach(sent.add);
    scene.send('start');
    expect(sent, isEmpty);
    scene.receive('{"type":"ready"}');
    expect(sent.map((s) => (jsonDecode(s) as Map)['type']), ['setup', 'start']);
    scene.receive('not json');
  });

  test('a damaged save starts fresh and is kept', () async {
    SharedPreferences.setMockInitialValues({'player': '{broken'});
    final prefs = await SharedPreferences.getInstance();
    expect((await loadPlayer(prefs)).coins, 0);
    expect(prefs.getString('player_damaged'), '{broken');
  });

  testWidgets('language and sound choices change the menu and are saved', (tester) async {
    tester.view.physicalSize = const Size(800, 360);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    final prefs = await pumpApp(tester);
    expect(find.text('Mulai ronda'), findsOneWidget);
    await tester.tap(find.text('English'));
    await tester.pumpAndSettle();
    expect(find.text('Start patrol'), findsOneWidget);
    await tester.ensureVisible(find.text('Sound on'));
    await tester.tap(find.text('Sound on'));
    await tester.pumpAndSettle();
    final saved = await loadPlayer(prefs);
    expect((saved.language, saved.sound), ('en', false));
  });

  testWidgets('starting hides the menu and Back opens it again', (tester) async {
    await pumpApp(tester);
    await tester.tap(find.text('Mulai ronda'));
    await tester.pumpAndSettle();
    expect(find.text('Mulai ronda'), findsNothing);
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(find.text('Mulai ronda'), findsOneWidget);
  });

  testWidgets('a room that does not open offers a retry that works', (tester) async {
    tester.view.physicalSize = const Size(568, 320);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    var opens = false;
    await pumpApp(tester, opens: () => opens);
    await tester.tap(find.text('Menyiapkan rumah'));
    await tester.pumpAndSettle();
    expect(find.text('Menyiapkan rumah'), findsOneWidget, reason: 'the menu stays while the room loads');
    await tester.pump(const Duration(seconds: 21));
    expect(find.text('Rumahnya gagal dibuka. Coba lagi, ya.'), findsOneWidget);
    opens = true;
    await tester.ensureVisible(find.text('Coba lagi'));
    await tester.tap(find.text('Coba lagi'));
    await tester.pumpAndSettle();
    expect(find.text('Mulai ronda'), findsOneWidget);
  });

  for (final size in const [Size(568, 320), Size(640, 360), Size(800, 360), Size(1280, 720)]) {
    for (final scale in [1.0, 1.3]) {
      for (final code in ['id', 'en']) {
        testWidgets('menu fits $size at text scale $scale in $code', (tester) async {
          tester.view.physicalSize = size;
          tester.view.devicePixelRatio = 1;
          tester.platformDispatcher.textScaleFactorTestValue = scale;
          addTearDown(tester.view.reset);
          addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
          await pumpApp(tester, player: PlayerData(language: code, coins: 12345));
          expect(tester.takeException(), isNull);
        });
      }
    }
  }
}
