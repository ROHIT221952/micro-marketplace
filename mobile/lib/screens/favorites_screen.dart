import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/product.dart';
import '../services/api_service.dart';
import '../providers/auth_provider.dart';
import 'product_detail_screen.dart';

class FavoritesScreen extends StatefulWidget {
  const FavoritesScreen({super.key});

  @override
  State<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends State<FavoritesScreen> {
  List<Product> _favorites = [];
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _loadFavorites();
  }

  Future<void> _loadFavorites() async {
    setState(() => _loading = true);
    try {
      final data = await ApiService.getFavorites();
      if (data['success'] == true) {
        setState(() {
          _favorites = (data['data'] as List).map((p) => Product.fromJson(p)).toList();
        });
      }
    } catch (e) {
      // ignore
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(color: Color(0xFF7C6DFA)));
    }

    if (_favorites.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('🤍', style: TextStyle(fontSize: 64)),
            const SizedBox(height: 20),
            const Text('No favorites yet', style: TextStyle(color: Color(0xFF9A96B8), fontSize: 22, fontWeight: FontWeight.w700)),
            const SizedBox(height: 8),
            const Text('Save products you love', style: TextStyle(color: Color(0xFF5A5875), fontSize: 15)),
          ],
        ),
      );
    }

    return RefreshIndicator(
      color: const Color(0xFF7C6DFA),
      onRefresh: _loadFavorites,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _favorites.length,
        itemBuilder: (ctx, i) => _FavoriteItem(
          product: _favorites[i],
          onRemoved: () => setState(() => _favorites.removeAt(i)),
        ),
      ),
    );
  }
}

class _FavoriteItem extends StatelessWidget {
  final Product product;
  final VoidCallback onRemoved;
  const _FavoriteItem({required this.product, required this.onRemoved});

  @override
  Widget build(BuildContext context) {
    final auth = context.read<AuthProvider>();

    return GestureDetector(
      onTap: () => Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => ProductDetailScreen(product: product)),
      ),
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        decoration: BoxDecoration(
          color: const Color(0xFF111118),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFF2A2A3A)),
        ),
        child: Row(
          children: [
            ClipRRect(
              borderRadius: const BorderRadius.only(topLeft: Radius.circular(16), bottomLeft: Radius.circular(16)),
              child: Image.network(
                product.image,
                width: 100, height: 100,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) => Container(
                  width: 100, height: 100,
                  color: const Color(0xFF1A1A24),
                  child: const Icon(Icons.image, color: Color(0xFF5A5875)),
                ),
              ),
            ),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      product.category,
                      style: const TextStyle(color: Color(0xFF7C6DFA), fontSize: 10, fontWeight: FontWeight.w700, letterSpacing: 0.5),
                    ),
                    const SizedBox(height: 4),
                    Text(product.title, maxLines: 2, overflow: TextOverflow.ellipsis,
                      style: const TextStyle(color: Color(0xFFF0EEFF), fontWeight: FontWeight.w600, fontSize: 14, height: 1.3),
                    ),
                    const SizedBox(height: 8),
                    Text('\$${product.price.toStringAsFixed(2)}',
                      style: const TextStyle(color: Color(0xFF7C6DFA), fontWeight: FontWeight.w800, fontSize: 18),
                    ),
                  ],
                ),
              ),
            ),
            IconButton(
              icon: const Icon(Icons.favorite, color: Color(0xFFF87171), size: 22),
              onPressed: () async {
                await auth.toggleFavorite(product.id);
                onRemoved();
              },
            ),
          ],
        ),
      ),
    );
  }
}
