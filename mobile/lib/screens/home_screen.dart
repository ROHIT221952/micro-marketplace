import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import 'products_screen.dart';
import 'favorites_screen.dart';
import 'login_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentIndex = 0;

  final List<Widget> _screens = const [
    ProductsScreen(),
    FavoritesScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            Text('◈ ', style: TextStyle(color: Color(0xFF7C6DFA), fontSize: 22)),
            Text('Marketplace', style: TextStyle(color: Color(0xFFF0EEFF), fontWeight: FontWeight.w800)),
          ],
        ),
        actions: [
          if (auth.user != null)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: PopupMenuButton(
                icon: CircleAvatar(
                  backgroundColor: const Color(0xFF7C6DFA).withOpacity(0.2),
                  child: Text(
                    (auth.user?['name'] ?? 'U')[0].toUpperCase(),
                    style: const TextStyle(color: Color(0xFF7C6DFA), fontWeight: FontWeight.w700),
                  ),
                ),
                color: const Color(0xFF1A1A24),
                itemBuilder: (_) => [
                  PopupMenuItem(
                    enabled: false,
                    child: Text(auth.user?['name'] ?? '', style: const TextStyle(color: Color(0xFF9A96B8), fontSize: 12)),
                  ),
                  PopupMenuItem(
                    onTap: () async {
                      await auth.logout();
                      Navigator.pushAndRemoveUntil(
                        context,
                        MaterialPageRoute(builder: (_) => const LoginScreen()),
                        (route) => false,
                      );
                    },
                    child: const Row(
                      children: [
                        Icon(Icons.logout, color: Color(0xFFF87171), size: 18),
                        SizedBox(width: 8),
                        Text('Logout', style: TextStyle(color: Color(0xFFF87171))),
                      ],
                    ),
                  ),
                ],
              ),
            ),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(height: 1, color: const Color(0xFF2A2A3A)),
        ),
      ),
      body: IndexedStack(index: _currentIndex, children: _screens),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          color: Color(0xFF111118),
          border: Border(top: BorderSide(color: Color(0xFF2A2A3A))),
        ),
        child: BottomNavigationBar(
          currentIndex: _currentIndex,
          onTap: (i) => setState(() => _currentIndex = i),
          backgroundColor: Colors.transparent,
          elevation: 0,
          selectedItemColor: const Color(0xFF7C6DFA),
          unselectedItemColor: const Color(0xFF5A5875),
          selectedLabelStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 12),
          items: const [
            BottomNavigationBarItem(icon: Icon(Icons.storefront_outlined), activeIcon: Icon(Icons.storefront), label: 'Browse'),
            BottomNavigationBarItem(icon: Icon(Icons.favorite_outline), activeIcon: Icon(Icons.favorite, color: Color(0xFFF87171)), label: 'Favorites'),
          ],
        ),
      ),
    );
  }
}
