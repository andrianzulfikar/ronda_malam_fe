import 'package:flutter/material.dart';

/// Night palette of the old house. The game has one look in every system mode.
abstract final class AppColors {
  static const night = Color(0xFF05100F);
  static const panel = Color(0xE60B2A27);
  static const brass = Color(0xFFE9C46A);
  static const onBrass = Color(0xFF1D1604);
  static const cream = Color(0xFFF6EAD2);
}

ThemeData buildAppTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: AppColors.brass, brightness: Brightness.dark).copyWith(
    primary: AppColors.brass,
    onPrimary: AppColors.onBrass,
    surface: AppColors.night,
    onSurface: AppColors.cream,
  );
  const minimumSize = Size(48, 52);
  final shape = RoundedRectangleBorder(borderRadius: BorderRadius.circular(10));
  const label = TextStyle(fontFamily: 'Figtree', fontSize: 17, fontWeight: FontWeight.w800);
  return ThemeData(
    colorScheme: scheme,
    fontFamily: 'Figtree',
    scaffoldBackgroundColor: AppColors.night,
    filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(minimumSize: minimumSize, shape: shape, textStyle: label)),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: minimumSize,
        shape: shape,
        textStyle: label,
        foregroundColor: AppColors.cream,
        backgroundColor: AppColors.panel,
        side: const BorderSide(color: Color(0x88E9C46A), width: 2),
      ),
    ),
  );
}
