import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'logger.dart';

/// Everything the game remembers on this device.
class PlayerData {
  const PlayerData({this.language, this.sound = true, this.coins = 0, this.wins = 0});

  /// `id` or `en`; null follows the device.
  final String? language;
  final bool sound;
  final int coins;
  final int wins;

  PlayerData copyWith({String? language, bool? sound, int? coins, int? wins}) =>
      PlayerData(language: language ?? this.language, sound: sound ?? this.sound, coins: coins ?? this.coins, wins: wins ?? this.wins);

  Map<String, dynamic> toJson() => {'schema': 1, 'language': language, 'sound': sound, 'coins': coins, 'wins': wins};

  factory PlayerData.fromJson(Map<String, dynamic> json) => PlayerData(
        language: json['language'] as String?,
        sound: json['sound'] as bool? ?? true,
        coins: json['coins'] as int? ?? 0,
        wins: json['wins'] as int? ?? 0,
      );
}

const _key = 'player';

/// Reads the save; a damaged one is kept under another key and play starts fresh.
Future<PlayerData> loadPlayer(SharedPreferences prefs) async {
  final raw = prefs.getString(_key);
  if (raw == null) return const PlayerData();
  try {
    return PlayerData.fromJson(jsonDecode(raw) as Map<String, dynamic>);
  } catch (e, stack) {
    AppLogger.instance.error('save could not be read', e, stack);
    await prefs.setString('${_key}_damaged', raw);
    return const PlayerData();
  }
}

/// Overridden in `main()` with the loaded values.
final sharedPreferencesProvider = Provider<SharedPreferences>((ref) => throw UnimplementedError());
final initialPlayerProvider = Provider<PlayerData>((ref) => const PlayerData());

final playerProvider = NotifierProvider<PlayerNotifier, PlayerData>(PlayerNotifier.new);

class PlayerNotifier extends Notifier<PlayerData> {
  @override
  PlayerData build() => ref.watch(initialPlayerProvider);

  void setLanguage(String code) => _save(state.copyWith(language: code));
  void toggleSound() => _save(state.copyWith(sound: !state.sound));
  void finishPatrol({required bool won, required int coins}) =>
      _save(state.copyWith(coins: state.coins + coins, wins: state.wins + (won ? 1 : 0)));

  void _save(PlayerData next) {
    state = next;
    ref.read(sharedPreferencesProvider).setString(_key, jsonEncode(next.toJson())).catchError((Object e, StackTrace stack) {
      AppLogger.instance.error('save could not be written', e, stack);
      return false;
    });
  }
}
