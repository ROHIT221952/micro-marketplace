import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/product.dart';
import '../providers/auth_provider.dart';

class ProductDetailScreen extends StatefulWidget {
  final Product product;
  const ProductDetailScreen({super.key, required this.product});

  @override
  State<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends State<ProductDetailScreen> {
  bool _favLoading = false;

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final isFav = auth.isFavorite(widget.product.id);

    return Scaffold(
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            expandedHeight: 320,
            pinned: true,
            flexibleSpace: FlexibleSpaceBar(
              background: Stack(
                fit: StackFit.expand,
                children: [
                  Image.network(
                    widget.product.image,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      color: const Color(0xFF1A1A24),
                      child: const Icon(Icons.image, color: Color(0xFF5A5875), size: 80),
                    ),
                  ),
                  // Gradient overlay
                  Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [Colors.transparent, const Color(0xFF0A0A0F).withOpacity(0.7)],
                      ),
                    ),
                  ),
                  // Category badge
                  Positioned(
                    bottom: 16, left: 16,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.7),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: const Color(0xFF7C6DFA).withOpacity(0.4)),
                      ),
                      child: Text(
                        widget.product.category,
                        style: const TextStyle(color: Color(0xFFA89DFF), fontSize: 12, fontWeight: FontWeight.w700),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),

          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    widget.product.title,
                    style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: Color(0xFFF0EEFF), height: 1.2),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    '\$${widget.product.price.toStringAsFixed(2)}',
                    style: const TextStyle(fontSize: 40, fontWeight: FontWeight.w800, color: Color(0xFF7C6DFA)),
                  ),
                  const SizedBox(height: 20),
                  const Text('Description', style: TextStyle(color: Color(0xFF9A96B8), fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 1)),
                  const SizedBox(height: 8),
                  Text(
                    widget.product.description,
                    style: const TextStyle(color: Color(0xFF9A96B8), fontSize: 15, height: 1.7),
                  ),
                  const SizedBox(height: 32),

                  // Details card
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: const Color(0xFF1A1A24),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFF2A2A3A)),
                    ),
                    child: Column(
                      children: [
                        _DetailRow('Category', widget.product.category),
                        const SizedBox(height: 10),
                        _DetailRow('Listed', _formatDate(widget.product.createdAt)),
                      ],
                    ),
                  ),
                  const SizedBox(height: 100),
                ],
              ),
            ),
          ),
        ],
      ),

      bottomNavigationBar: Container(
        padding: EdgeInsets.only(left: 24, right: 24, bottom: MediaQuery.of(context).padding.bottom + 16, top: 16),
        decoration: const BoxDecoration(
          color: Color(0xFF111118),
          border: Border(top: BorderSide(color: Color(0xFF2A2A3A))),
        ),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          child: ElevatedButton(
            onPressed: _favLoading ? null : () async {
              setState(() => _favLoading = true);
              await auth.toggleFavorite(widget.product.id);
              setState(() => _favLoading = false);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: isFav ? const Color(0xFFEF4444) : const Color(0xFF7C6DFA),
              padding: const EdgeInsets.symmetric(vertical: 16),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
            child: _favLoading
                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                : Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(isFav ? Icons.favorite : Icons.favorite_outline, size: 20),
                      const SizedBox(width: 8),
                      Text(
                        isFav ? 'Saved to Favorites' : 'Add to Favorites',
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                      ),
                    ],
                  ),
          ),
        ),
      ),
    );
  }

  String _formatDate(DateTime dt) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return '${months[dt.month - 1]} ${dt.day}, ${dt.year}';
  }
}

class _DetailRow extends StatelessWidget {
  final String label;
  final String value;
  const _DetailRow(this.label, this.value);

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label, style: const TextStyle(color: Color(0xFF5A5875), fontSize: 13)),
        Text(value, style: const TextStyle(color: Color(0xFF9A96B8), fontSize: 13, fontWeight: FontWeight.w600)),
      ],
    );
  }
}
