import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductImage from '../components/product-image';
import { getProducts } from '../api/client';
import { colors } from '../theme/colors';

export const CATEGORIES = ['Tất cả', 'Serum', 'Chống nắng', 'Son môi', 'Dưỡng ẩm', 'Làm sạch'];

export default function DiscoverScreen({ navigation, route }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const filterRequestId = route?.params?.filterRequestId;
  const [searchState, setSearchState] = useState({ filterRequestId, value: '' });
  const search = searchState.filterRequestId === filterRequestId ? searchState.value : '';
  const routeCategory = route?.params?.category;
  const selectedCat = CATEGORIES.includes(routeCategory) ? routeCategory : 'Tất cả';

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        console.log('Lỗi tải sản phẩm:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const filtered = products.filter((item) => {
    const matchCat = selectedCat === 'Tất cả' || item.category === selectedCat;
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation?.navigate('ProductDetail', { product: item })}
    >
      <ProductImage uri={item.image} style={styles.image} accessibilityLabel={item.name} />
      <View style={styles.info}>
        <Text style={styles.brand}>{item.brand}</Text>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.price}>{Number(item.price).toLocaleString('vi-VN')}đ</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.brandBanner}>
        <Text style={styles.brandTitle}>Lumi Routine ✨</Text>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Tìm mỹ phẩm..."
        placeholderTextColor={colors.textSecondary}
        value={search}
        onChangeText={(value) => setSearchState({ filterRequestId, value })}
      />

      <View style={styles.catRow}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(item) => item}
          renderItem={({ item }) => {
            const active = selectedCat === item;
            return (
              <TouchableOpacity
                style={[styles.catBtn, active && styles.catBtnActive]}
                onPress={() => {
                  navigation.setParams({ category: item });
                  setSearchState({ filterRequestId, value: '' });
                }}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={styles.empty}>Không tìm thấy sản phẩm nào</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  brandBanner: {
    marginTop: 12,
    marginBottom: 16,
    paddingVertical: 22,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    color: colors.text,
    marginBottom: 16,
    fontSize: 15,
  },
  catRow: { marginBottom: 16 },
  catBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 10,
  },
  catBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  catText: { color: colors.textSecondary, fontWeight: '600', fontSize: 13 },
  catTextActive: { color: '#FFFFFF' },
  row: { justifyContent: 'space-between', marginBottom: 14 },
  card: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 2,
  },
  image: { width: '100%', height: 156, backgroundColor: colors.secondary },
  info: { padding: 12 },
  brand: { fontSize: 11, color: colors.textSecondary, marginBottom: 4, letterSpacing: 0.3 },
  name: { fontSize: 14, fontWeight: '600', color: colors.text, minHeight: 38, lineHeight: 19 },
  price: { fontSize: 14, fontWeight: '700', color: colors.primaryDark, marginTop: 8 },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 40, fontSize: 15 },
});