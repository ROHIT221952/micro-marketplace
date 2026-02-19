import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';

class AuthProvider extends ChangeNotifier {
  Map<String, dynamic>? _user;
  bool _isLoading = false;
  List<String> _favorites = [];

  Map<String, dynamic>? get user => _user;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _user != null;
  List<String> get favorites => _favorites;

  AuthProvider() {
    _loadUser();
  }

  Future<void> _loadUser() async {
    final prefs = await SharedPreferences.getInstance();
    final userStr = prefs.getString('user');
    if (userStr != null) {
      _user = jsonDecode(userStr);
      await loadFavorites();
    }
    notifyListeners();
  }

  Future<String?> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();
    try {
      final data = await ApiService.login(email, password);
      if (data['success'] == true) {
        _user = data['user'];
        await loadFavorites();
        notifyListeners();
        return null;
      }
      return data['message'] ?? 'Login failed';
    } catch (e) {
      return 'Connection error. Check your network.';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<String?> register(String name, String email, String password) async {
    _isLoading = true;
    notifyListeners();
    try {
      final data = await ApiService.register(name, email, password);
      if (data['success'] == true) {
        _user = data['user'];
        notifyListeners();
        return null;
      }
      return data['message'] ?? 'Registration failed';
    } catch (e) {
      return 'Connection error. Check your network.';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> logout() async {
    await ApiService.logout();
    _user = null;
    _favorites = [];
    notifyListeners();
  }

  Future<void> loadFavorites() async {
    try {
      final data = await ApiService.getFavorites();
      if (data['success'] == true) {
        _favorites = (data['data'] as List).map((p) => p['_id'].toString()).toList();
        notifyListeners();
      }
    } catch (e) {
      // ignore
    }
  }

  bool isFavorite(String productId) => _favorites.contains(productId);

  Future<void> toggleFavorite(String productId) async {
    if (isFavorite(productId)) {
      _favorites.remove(productId);
      notifyListeners();
      await ApiService.removeFavorite(productId);
    } else {
      _favorites.add(productId);
      notifyListeners();
      await ApiService.addFavorite(productId);
    }
  }
}
