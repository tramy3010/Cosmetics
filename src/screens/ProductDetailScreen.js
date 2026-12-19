import { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductImage from '../components/product-image';
import { useDispatch, useSelector } from 'react-redux';
import { getComments, postComment } from '../api/client';
import { addToCart } from '../redux/cartSlice';
import { toggleFavorite } from '../redux/favoritesSlice';
import { addToRoutine } from '../redux/routineSlice';
import { colors } from '../theme/colors';

export default function ProductDetailScreen({ route }) {
  const { product } = route.params;
  const dispatch = useDispatch();

  const isFav = useSelector((state) =>
  (state.favorites?.items || []).some((item) => item.id === product?.id)
);

  const [comments, setComments] = useState([]);
  const [author, setAuthor] = useState('Minh Anh');
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadComments = async () => {
      try {
        const data = await getComments(product.id);
        setComments(data);
      } catch (err) {
        console.log('Lỗi tải bình luận:', err.message);
      }
    };

    loadComments();
  }, [product.id]);

  const handleSendComment = async () => {
    if (!text.trim()) {
      Alert.alert('Nhắc nhẹ', 'Bạn nhập nội dung đánh giá trước nhé.');
      return;
    }
    try {
      setSubmitting(true);
      const created = await postComment({
        productId: product.id,
        author: author.trim() || 'Khách',
        text: text.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setComments((prev) => [...prev, created]);
      setText('');
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddRoutine = (slot, label) => {
    dispatch(addToRoutine({ slot, product }));
    Alert.alert('Đã lưu', `Đã thêm vào chu trình ${label}.`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <ProductImage uri={product.image} style={styles.image} accessibilityLabel={product.name} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>{product.brand} • {product.category}</Text>
            <Text style={styles.name}>{product.name}</Text>
            <Text style={styles.price}>{Number(product.price).toLocaleString('vi-VN')}đ</Text>
          </View>
          <TouchableOpacity
            style={styles.favBtn}
            onPress={() => dispatch(toggleFavorite(product))}
          >
            <Text style={styles.favIcon}>{isFav ? '♥' : '♡'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.desc}>{product.description}</Text>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => {
            dispatch(addToCart(product));
            Alert.alert('Đã thêm', 'Sản phẩm đã vào Beauty Bag.');
          }}
        >
          <Text style={styles.primaryBtnText}>+ Thêm vào Beauty Bag</Text>
        </TouchableOpacity>

        <View style={styles.routineRow}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => handleAddRoutine('morning', 'Sáng (AM)')}
          >
            <Text style={styles.secondaryBtnText}>☀️ Lưu Sáng</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => handleAddRoutine('night', 'Tối (PM)')}
          >
            <Text style={styles.secondaryBtnText}>🌙 Lưu Tối</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Đánh giá ({comments.length})</Text>
        {comments.map((c) => (
          <View key={c.id} style={styles.commentCard}>
            <Text style={styles.commentAuthor}>{c.author} • {c.createdAt}</Text>
            <Text style={styles.commentText}>{c.text}</Text>
          </View>
        ))}

        <TextInput
          style={styles.input}
          placeholder="Tên của bạn"
          placeholderTextColor={colors.textSecondary}
          value={author}
          onChangeText={setAuthor}
        />
        <TextInput
          style={[styles.input, { height: 76 }]}
          placeholder="Viết cảm nhận về sản phẩm..."
          placeholderTextColor={colors.textSecondary}
          multiline
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity
          style={[styles.primaryBtn, submitting && { opacity: 0.6 }]}
          disabled={submitting}
          onPress={handleSendComment}
        >
          <Text style={styles.primaryBtnText}>
            {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  image: { width: '100%', height: 300, backgroundColor: colors.secondary },
  body: { padding: 18 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  brand: { fontSize: 12, color: colors.textSecondary, marginBottom: 6, letterSpacing: 0.3 },
  name: { fontSize: 22, lineHeight: 29, fontWeight: '700', color: colors.text },
  price: { fontSize: 20, fontWeight: '700', color: colors.primaryDark, marginTop: 8 },
  favBtn: {
    width: 48,
    height: 48,
    borderRadius: 22,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favIcon: { fontSize: 22, color: colors.primaryDark },
  desc: { fontSize: 15, color: colors.textSecondary, lineHeight: 23, marginTop: 16, marginBottom: 20 },
  primaryBtn: {
    backgroundColor: colors.primary,
    minHeight: 52,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15, letterSpacing: 0.2 },
  routineRow: { flexDirection: 'row', gap: 10, marginBottom: 26 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryBtnText: { color: colors.text, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 12 },
  commentCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  commentAuthor: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  commentText: { fontSize: 14, color: colors.text, marginTop: 6, lineHeight: 20 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.text,
    marginBottom: 10,
    fontSize: 15,
  },
});