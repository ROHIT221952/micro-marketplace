import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  static const String baseUrl = 'http://10.0.2.2:5000'; // Android emulator
  // Use 'http://localhost:5000' for iOS simulator
  // Use your machine IP for physical device e.g. 'http://192.168.1.x:5000'

  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token');
  }

  static Future<Map<String, String>> _headers({bool auth = false}) async {
    final headers = {'Content-Type': 'application/json'};
    if (auth) {
      final token = await getToken();
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  // Auth
  static Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: await _headers(),
      body: jsonEncode({'email': email, 'password': password}),
    );
    final data = jsonDecode(res.body);
    if (res.statusCode == 200) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', data['token']);
      await prefs.setString('user', jsonEncode(data['user']));
    }
    return data;
  }

  static Future<Map<String, dynamic>> register(String name, String email, String password) async {
    final res = await http.post(
      Uri.parse('$baseUrl/auth/register'),
      headers: await _headers(),
      body: jsonEncode({'name': name, 'email': email, 'password': password}),
    );
    final data = jsonDecode(res.body);
    if (res.statusCode == 201) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', data['token']);
      await prefs.setString('user', jsonEncode(data['user']));
    }
    return data;
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    await prefs.remove('user');
  }

  // Products
  static Future<Map<String, dynamic>> getProducts({int page = 1, int limit = 10, String search = ''}) async {
    final uri = Uri.parse('$baseUrl/products').replace(queryParameters: {
      'page': page.toString(),
      'limit': limit.toString(),
      if (search.isNotEmpty) 'search': search,
    });
    final res = await http.get(uri, headers: await _headers());
    return jsonDecode(res.body);
  }

  static Future<Map<String, dynamic>> getProduct(String id) async {
    final res = await http.get(Uri.parse('$baseUrl/products/$id'), headers: await _headers());
    return jsonDecode(res.body);
  }

  // Favorites
  static Future<Map<String, dynamic>> getFavorites() async {
    final res = await http.get(Uri.parse('$baseUrl/favorites'), headers: await _headers(auth: true));
    return jsonDecode(res.body);
  }

  static Future<Map<String, dynamic>> addFavorite(String productId) async {
    final res = await http.post(
      Uri.parse('$baseUrl/favorites/$productId'),
      headers: await _headers(auth: true),
    );
    return jsonDecode(res.body);
  }

  static Future<Map<String, dynamic>> removeFavorite(String productId) async {
    final res = await http.delete(
      Uri.parse('$baseUrl/favorites/$productId'),
      headers: await _headers(auth: true),
    );
    return jsonDecode(res.body);
  }
}
