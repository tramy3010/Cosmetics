import * as Notifications from 'expo-notifications';
import { useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductImage from '../components/product-image';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder } from '../api/client';
import { addToCart, clearCart, updateQty } from '../redux/cartSlice';
import { removeFavorite } from '../redux/favoritesSlice';
import { colors } from '../theme/colors';

export default function CartScreen() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart?.items || []);
  const favorites = useSelector((state) => state.favorites?.items || []);

  const [modalVisible, setModalVisible] = useState(false);
  const [customerName, setCustomerName] = useState('Minh Anh');
  const [phone, setPhone] = useState('0901234567');
  const [address, setAddress] = useState('');

  const total = items.reduce(
    (sum, i) => sum + Number(i.product.price) * Number(i.qty),
    0
  );

  const handleCheckout = async () => {
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đủ tên, SĐT và địa chỉ.');
      return;
    }

    try {
      await createOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.price,
          qty: i.qty,
        })),
        total,
        status: 'Đang xử lý',
        createdAt: new Date().toISOString().slice(0, 10),
      });

      dispatch(clearCart());
      setModalVisible(false);
      setAddress('');

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🛍️ Đặt hàng thành công!',
          body: `Đơn mỹ phẩm ${total.toLocaleString('vi-VN')}đ đang được chuẩn bị.`,
        },
        trigger: null,
      });

      Alert.alert('Thành công', 'Đơn hàng đã được lưu lên server!');
    } catch (err) {
      Alert.alert('Lỗi đặt hàng', err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.product.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>Trong túi ({items.length})</Text>
        }
        ListEmptyComponent={<Text style={styles.empty}>Túi đồ đang trống.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <ProductImage
              uri={item.product.image}
              style={styles.img}
              accessibilityLabel={item.product.name}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.product.name}</Text>
              <Text style={styles.price}>
                {Number(item.product.price).toLocaleString('vi-VN')}đ
              </Text>
            </View>
            <View style={styles.qtyRow}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => dispatch(updateQty({ id: item.product.id, delta: -1 }))}
              >
                <Text style={styles.qtyText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyNum}>{item.qty}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => dispatch(updateQty({ id: item.product.id, delta: 1 }))}
              >
                <Text style={styles.qtyText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.favoritesSection}>
            <Text style={styles.sectionTitle}>Yêu thích ({favorites.length})</Text>
            {favorites.length === 0 ? (
              <Text style={styles.emptyFavorites}>Chưa có sản phẩm yêu thích.</Text>
            ) : (
              favorites.map((product) => (
                <View key={product.id} style={styles.favoriteCard}>
                  <ProductImage
                    uri={product.image}
                    style={styles.img}
                    accessibilityLabel={product.name}
                  />
                  <View style={styles.favoriteInfo}>
                    <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
                    <Text style={styles.price}>
                      {Number(product.price).toLocaleString('vi-VN')}đ
                    </Text>
                  </View>
                  <View style={styles.favoriteActions}>
                    <TouchableOpacity
                      style={styles.addFavoriteButton}
                      onPress={() => dispatch(addToCart(product))}
                      accessibilityRole="button"
                      accessibilityLabel={`Thêm ${product.name} vào túi`}
                    >
                      <Text style={styles.addFavoriteText}>+ Thêm</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => dispatch(removeFavorite(product.id))}
                      accessibilityRole="button"
                      accessibilityLabel={`Bỏ yêu thích ${product.name}`}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Text style={styles.removeFavorite}>Bỏ tim</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        }
      />

      {items.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.total}>Tổng: {total.toLocaleString('vi-VN')}đ</Text>
          <TouchableOpacity style={styles.checkoutBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.checkoutText}>Đặt hàng</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Thông tin giao hàng</Text>
            <TextInput
              style={styles.input}
              placeholder="Họ và tên"
              value={customerName}
              onChangeText={setCustomerName}
            />
            <TextInput
              style={styles.input}
              placeholder="Số điện thoại"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <TextInput
              style={styles.input}
              placeholder="Địa chỉ nhận hàng"
              value={address}
              onChangeText={setAddress}
            />
            <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
              <Text style={styles.checkoutText}>Xác nhận đặt hàng</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={{ marginTop: 10 }}>
              <Text style={{ textAlign: 'center', color: colors.textSecondary }}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  listContent: { paddingBottom: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: 16,
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  img: { width: 68, height: 68, borderRadius: 12, backgroundColor: colors.secondary },
  favoriteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 10,
    marginBottom: 10,
  },
  favoriteInfo: { flex: 1 },
  favoriteActions: { alignItems: 'center', gap: 10 },
  addFavoriteButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: colors.secondary,
  },
  addFavoriteText: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
  removeFavorite: { color: colors.danger, fontSize: 11, fontWeight: '600' },
  favoritesSection: { paddingBottom: 8 },
  emptyFavorites: {
    textAlign: 'center',
    color: colors.textSecondary,
    fontSize: 14,
    paddingVertical: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
  },
  name: { fontWeight: '600', color: colors.text, fontSize: 14, lineHeight: 19 },
  price: { color: colors.primaryDark, fontWeight: '700', marginTop: 6, fontSize: 14 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { fontWeight: '700', color: colors.text },
  qtyNum: { fontWeight: '700', color: colors.text },
  footer: {
    paddingHorizontal: 4,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  total: { fontSize: 16, fontWeight: '700', color: colors.text },
  checkoutBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    minHeight: 48,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  modalBg: { flex: 1, backgroundColor: 'rgba(45,36,39,0.42)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 19, fontWeight: '700', color: colors.text, marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    color: colors.text,
    fontSize: 15,
  },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 48, fontSize: 15 },
});