import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/product.dart';
import '../services/api_service.dart';
import '../providers/auth_provider.dart';
import 'product_detail_screen.dart';

class ProductsScreen extends StatefulWidget {
  const ProductsScreen({super.key});

  @override
  State<ProductsScreen> createState() => _ProductsScreenState();
}

class _ProductsScreenState extends State<ProductsScreen> {
  List<Product> _products = [];
  bool _loading = false;
  int _page = 1;
  int _totalPages = 1;
  int _total = 0;
  String _search = '';
  final _searchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _fetchProducts();
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _fetchProducts({bool reset = false}) async {
    if (reset) { setState(() => _page = 1); }
    setState(() => _loading = true);
    try {
      final data = await ApiService.getProducts(page: _page, search: _search);
      if (data['success'] == true) {
        setState(() {
          _products = (data['data'] as List).map((p) => Product.fromJson(p)).toList();
          _totalPages = data['pagination']['pages'] ?? 1;
          _total = data['pagination']['total'] ?? 0;
        });
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Failed to load products'), backgroundColor: Color(0xFFF87171)),
      );
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Search bar
        Container(
          padding: const EdgeInsets.all(16),
          decoration: const BoxDecoration(
            color: Color(0xFF111118),
            border: Border(bottom: BorderSide(color: Color(0xFF2A2A3A))),
          ),
          child: TextField(
            controller: _searchCtrl,
            decoration: InputDecoration(
              hintText: 'Search products...',
              prefixIcon: const Icon(Icons.search, color: Color(0xFF5A5875)),
              suffixIcon: _search.isNotEmpty
                ? IconButton(
                    icon: const Icon(Icons.close, color: Color(0xFF9A96B8)),
                    onPressed: () {
                      _searchCtrl.clear();
                      setState(() => _search = '');
                      _fetchProducts(reset: true);
                    },
                  )
                : null,
            ),
            style: const TextStyle(color: Color(0xFFF0EEFF)),
            onChanged: (v) {
              setState(() => _search = v);
              Future.delayed(const Duration(milliseconds: 400), () {
                if (_search == v) _fetchProducts(reset: true);
              });
            },
          ),
        ),

        // Count
        if (_total > 0)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            child: Text(
              '$_total products found',
              style: const TextStyle(color: Color(0xFF5A5875), fontSize: 12),
            ),
          ),

        // Products grid
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator(color: Color(0xFF7C6DFA)))
              : _products.isEmpty
                  ? const Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text('🔍', style: TextStyle(fontSize: 48)),
                          SizedBox(height: 16),
                          Text('No products found', style: TextStyle(color: Color(0xFF9A96B8), fontSize: 18, fontWeight: FontWeight.w600)),
                        ],
                      ),
                    )
                  : RefreshIndicator(
                      color: const Color(0xFF7C6DFA),
                      onRefresh: () => _fetchProducts(),
                      child: GridView.builder(
                        padding: const EdgeInsets.all(16),
                        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: 2,
                          childAspectRatio: 0.72,
                          crossAxisSpacing: 12,
                          mainAxisSpacing: 12,
                        ),
                        itemCount: _products.length,
                        itemBuilder: (ctx, i) => _ProductCard(product: _products[i]),
                      ),
                    ),
        ),

        // Pagination
        if (_totalPages > 1)
          Container(
            padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
            decoration: const BoxDecoration(
              color: Color(0xFF111118),
              border: Border(top: BorderSide(color: Color(0xFF2A2A3A))),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                IconButton(
                  onPressed: _page > 1 ? () { setState(() => _page--); _fetchProducts(); } : null,
                  icon: const Icon(Icons.chevron_left),
                  color: const Color(0xFF7C6DFA),
                ),
                Text(
                  'Page $_page of $_totalPages',
                  style: const TextStyle(color: Color(0xFF9A96B8), fontSize: 14, fontWeight: FontWeight.w600),
                ),
                IconButton(
                  onPressed: _page < _totalPages ? () { setState(() => _page++); _fetchProducts(); } : null,
                  icon: const Icon(Icons.chevron_right),
                  color: const Color(0xFF7C6DFA),
                ),
              ],
            ),
          ),
      ],
    );
  }
}

class _ProductCard extends StatefulWidget {
  final Product product;
  const _ProductCard({required this.product});

  @override
  State<_ProductCard> createState() => _ProductCardState();
}

class _ProductCardState extends State<_ProductCard> with SingleTickerProviderStateMixin {
  late AnimationController _heartCtrl;

  @override
  void initState() {
    super.initState();
    _heartCtrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 400));
  }

  @override
  void dispose() {
    _heartCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final isFav = auth.isFavorite(widget.product.id);

    return GestureDetector(
      onTap: () => Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => ProductDetailScreen(product: widget.product)),
      ),
      child: Container(
        decoration: BoxDecoration(
          color: const Color(0xFF111118),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFF2A2A3A)),
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Image
            Expanded(
              flex: 3,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Image.network(
                    widget.product.image,
                    fit: BoxFit.cover,
                    errorBuilder: (_, __, ___) => Container(
                      color: const Color(0xFF1A1A24),
                      child: const Icon(Icons.image_not_supported, color: Color(0xFF5A5875), size: 40),
                    ),
                  ),
                  // Category badge
                  Positioned(
                    top: 8, left: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.black.withOpacity(0.7),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: const Color(0xFF7C6DFA).withOpacity(0.4)),
                      ),
                      child: Text(widget.product.category, style: const TextStyle(color: Color(0xFFA89DFF), fontSize: 9, fontWeight: FontWeight.w700)),
                    ),
                  ),
                  // Fav button
                  Positioned(
                    top: 6, right: 6,
                    child: GestureDetector(
                      onTap: () async {
                        _heartCtrl.forward(from: 0);
                        await auth.toggleFavorite(widget.product.id);
                      },
                      child: AnimatedBuilder(
                        animation: _heartCtrl,
                        builder: (_, child) => Transform.scale(
                          scale: 1 + 0.3 * (0.5 - (_heartCtrl.value - 0.5).abs()),
                          child: Container(
                            width: 32, height: 32,
                            decoration: BoxDecoration(
                              color: Colors.black.withOpacity(0.6),
                              shape: BoxShape.circle,
                            ),
                            child: Icon(
                              isFav ? Icons.favorite : Icons.favorite_outline,
                              color: isFav ? const Color(0xFFF87171) : Colors.white70,
                              size: 16,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            // Info
            Expanded(
              flex: 2,
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      widget.product.title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(color: Color(0xFFF0EEFF), fontWeight: FontWeight.w600, fontSize: 12, height: 1.3),
                    ),
                    const Spacer(),
                    Text(
                      '\$${widget.product.price.toStringAsFixed(2)}',
                      style: const TextStyle(color: Color(0xFF7C6DFA), fontWeight: FontWeight.w800, fontSize: 16),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
