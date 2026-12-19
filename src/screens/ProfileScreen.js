import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    Modal,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { colors } from '../theme/colors';

const PROFILE_KEY = 'lumi_user_profile';
const DEMO_ACCOUNTS_KEY = 'lumi_demo_accounts';
const DEMO_SESSION_KEY = 'lumi_demo_session';

export default function ProfileScreen() {
  const [name, setName] = useState('Minh Anh');
  const [skinType, setSkinType] = useState('Da hỗn hợp');
  const [avatar, setAvatar] = useState(null);
  const [authMode, setAuthMode] = useState(null);
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPasswordConfirm, setAuthPasswordConfirm] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const saved = await SecureStore.getItemAsync(PROFILE_KEY);
        const session = await SecureStore.getItemAsync(DEMO_SESSION_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          setName(parsed.name || 'Minh Anh');
          setSkinType(parsed.skinType || 'Da hỗn hợp');
          setAvatar(parsed.avatar || null);
        }
        if (session) {
          const parsedSession = JSON.parse(session);
          if (parsedSession?.username) {
            setLoggedInUser(parsedSession);
            setName(parsedSession.username);
          } else {
            await SecureStore.deleteItemAsync(DEMO_SESSION_KEY);
          }
        }
      } catch (error) {
        Alert.alert('Không thể tải hồ sơ', error.message);
      }
    })();
  }, []);

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setAvatar(res.assets[0].uri);
    }
  };

  const saveProfile = async () => {
    try {
      await SecureStore.setItemAsync(
        PROFILE_KEY,
        JSON.stringify({ name, skinType, avatar })
      );
      Alert.alert('Đã lưu', 'Thông tin cá nhân đã được lưu bằng Secure Store.');
    } catch (error) {
      Alert.alert('Không thể lưu hồ sơ', error.message);
    }
  };

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthUsername('');
    setAuthPassword('');
    setAuthPasswordConfirm('');
    setRememberMe(true);
  };

  const closeAuth = () => {
    setAuthMode(null);
    setAuthPassword('');
    setAuthPasswordConfirm('');
  };

  const finishLogin = async (account) => {
    const session = { username: account.username };
    if (rememberMe) {
      await SecureStore.setItemAsync(DEMO_SESSION_KEY, JSON.stringify(session));
    } else {
      await SecureStore.deleteItemAsync(DEMO_SESSION_KEY);
    }
    setLoggedInUser(session);
    setName(account.username);
    closeAuth();
    Alert.alert('Đăng nhập thành công', `Xin chào ${account.username}!`);
  };

  const submitAuth = async () => {
    const username = authUsername.trim();
    if (!username) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên đăng nhập.');
      return;
    }
    if (username.length < 3) {
      Alert.alert('Tên đăng nhập chưa hợp lệ', 'Tên đăng nhập cần có ít nhất 3 ký tự.');
      return;
    }
    if (authPassword.length < 4) {
      Alert.alert('Mật khẩu chưa hợp lệ', 'Mật khẩu cần có ít nhất 4 ký tự.');
      return;
    }
    try {
      const savedAccounts = await SecureStore.getItemAsync(DEMO_ACCOUNTS_KEY);
      const accounts = savedAccounts ? JSON.parse(savedAccounts) : [];
      if (!Array.isArray(accounts)) {
        throw new Error('Dữ liệu tài khoản demo không hợp lệ.');
      }
      const normalizedUsername = username.toLowerCase();
      const account = accounts.find(
        (item) => item?.username?.toLowerCase() === normalizedUsername,
      );

      if (authMode === 'register') {
        if (authPassword !== authPasswordConfirm) {
          Alert.alert('Mật khẩu không khớp', 'Vui lòng nhập lại mật khẩu xác nhận.');
          return;
        }
        if (account) {
          Alert.alert('Tên đăng nhập đã tồn tại', 'Hãy chọn tên khác hoặc đăng nhập.');
          return;
        }
        const newAccount = { username, password: authPassword };
        await SecureStore.setItemAsync(
          DEMO_ACCOUNTS_KEY,
          JSON.stringify([...accounts, newAccount]),
        );
        await finishLogin(newAccount);
        return;
      }

      if (!account || account.password !== authPassword) {
        Alert.alert('Thông tin chưa đúng', 'Tên đăng nhập hoặc mật khẩu không chính xác.');
        return;
      }
      await finishLogin(account);
    } catch (error) {
      Alert.alert('Không thể đăng nhập', error.message);
    }
  };

  const signOut = async () => {
    try {
      await SecureStore.deleteItemAsync(DEMO_SESSION_KEY);
      setLoggedInUser(null);
      Alert.alert('Đã đăng xuất', 'Bạn đã đăng xuất khỏi tài khoản demo.');
    } catch (error) {
      Alert.alert('Không thể đăng xuất', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.profileScroll}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.accountCard}>
          <Text style={styles.accountTitle}>
            {loggedInUser ? `Xin chào, ${loggedInUser.username}` : 'Tài khoản Lumi'}
          </Text>
          <Text style={styles.accountDescription}>
            {loggedInUser
              ? `Tên đăng nhập: @${loggedInUser.username}`
              : 'Đăng nhập hoặc tạo tài khoản để bắt đầu trải nghiệm.'}
          </Text>
          {loggedInUser ? (
            <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
              <Text style={styles.logoutButtonText}>Đăng xuất</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.accountActions}>
              <TouchableOpacity
                style={styles.loginButton}
                onPress={() => openAuth('login')}
              >
                <Text style={styles.loginButtonText}>Đăng nhập</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.registerButton}
                onPress={() => openAuth('register')}
              >
                <Text style={styles.registerButtonText}>Đăng ký</Text>
              </TouchableOpacity>
            </View>
          )}
          <Text style={styles.demoNote}>
            {loggedInUser
              ? 'Bạn đang đăng nhập trên thiết bị này'
              : 'Đăng nhập demo · dữ liệu lưu cục bộ trên thiết bị'}
          </Text>
        </View>

        <View style={styles.profileBox}>
          <Text style={styles.sectionLabel}>Hồ sơ cá nhân</Text>
          <TouchableOpacity onPress={pickAvatar} style={styles.avatarWrap}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatar} />
            ) : (
              <Text style={styles.avatarPlaceholder}>Chọn ảnh</Text>
            )}
          </TouchableOpacity>

          <View style={styles.profileFields}>
            {loggedInUser?.username && (
              <>
                <Text style={styles.fieldLabel}>Tên đăng nhập</Text>
                <TextInput
                  style={[styles.input, styles.readOnlyInput]}
                  value={loggedInUser.username}
                  editable={false}
                  accessibilityLabel="Tên đăng nhập"
                />
              </>
            )}
            <Text style={styles.fieldLabel}>Tên hiển thị</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên của bạn"
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
            />
            <Text style={styles.fieldLabel}>Loại da</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: Da dầu, da khô..."
              placeholderTextColor={colors.textSecondary}
              value={skinType}
              onChangeText={setSkinType}
            />
            <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
              <Text style={styles.saveText}>Lưu hồ sơ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={authMode !== null}
        transparent
        animationType="fade"
        onRequestClose={closeAuth}
      >
        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={styles.modalBackdrop}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.authCard}>
            <View style={styles.authTopRow}>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Đóng"
                onPress={closeAuth}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.authBrand}>Lumi Routine</Text>
            <Text style={styles.authEyebrow}>BEAUTY · CARE</Text>
            <Text style={styles.authTitle}>
              {authMode === 'register' ? 'Tạo tài khoản' : 'Chào mừng bạn'}
            </Text>
            <Text style={styles.authDescription}>
              {authMode === 'register'
                ? 'Tạo tài khoản demo để lưu hồ sơ và routine của bạn.'
                : 'Đăng nhập bằng tên đăng nhập và mật khẩu của bạn.'}
            </Text>

            <View style={styles.authInputWrap}>
              <SymbolView
                name={{ ios: 'person', android: 'person', web: 'person' }}
                tintColor={colors.textSecondary}
                size={20}
              />
              <TextInput
                style={styles.authInput}
                placeholder="Tên đăng nhập"
                placeholderTextColor={colors.textSecondary}
                value={authUsername}
                onChangeText={setAuthUsername}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="username"
                autoComplete="username"
              />
            </View>
            <View style={styles.authInputWrap}>
              <SymbolView
                name={{ ios: 'key.fill', android: 'key', web: 'key' }}
                tintColor={colors.textSecondary}
                size={20}
              />
              <TextInput
                style={styles.authInput}
                placeholder="Mật khẩu"
                placeholderTextColor={colors.textSecondary}
                value={authPassword}
                onChangeText={setAuthPassword}
                secureTextEntry
                textContentType={authMode === 'register' ? 'newPassword' : 'password'}
                autoComplete={authMode === 'register' ? 'new-password' : 'password'}
              />
            </View>
            {authMode === 'register' && (
              <View style={styles.authInputWrap}>
                <SymbolView
                  name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
                  tintColor={colors.textSecondary}
                  size={20}
                />
                <TextInput
                  style={styles.authInput}
                  placeholder="Nhập lại mật khẩu"
                  placeholderTextColor={colors.textSecondary}
                  value={authPasswordConfirm}
                  onChangeText={setAuthPasswordConfirm}
                  secureTextEntry
                  textContentType="newPassword"
                  autoComplete="new-password"
                />
              </View>
            )}

            {authMode === 'login' && (
              <TouchableOpacity
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
                style={styles.rememberRow}
                onPress={() => setRememberMe((current) => !current)}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe && <Text style={styles.checkboxMark}>✓</Text>}
                </View>
                <Text style={styles.rememberText}>Ghi nhớ đăng nhập</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.authSubmitButton}
              onPress={submitAuth}
            >
              <Text style={styles.authSubmitText}>
                {authMode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.authSwitch}
              onPress={() => {
                setAuthMode(authMode === 'register' ? 'login' : 'register');
                setAuthPassword('');
                setAuthPasswordConfirm('');
              }}
            >
              <Text style={styles.authSwitchText}>
                {authMode === 'register'
                  ? 'Đã có tài khoản? Đăng nhập'
                  : 'Chưa có tài khoản? Đăng ký'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.continueShopping} onPress={closeAuth}>
              <Text style={styles.continueShoppingText}>Quay lại hồ sơ</Text>
            </TouchableOpacity>
            <Text style={styles.authDemoNote}>
              Bản demo lưu thông tin trên thiết bị, chưa kết nối máy chủ.
            </Text>
          </View>
        </ScrollView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  profileScroll: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  accountCard: {
    marginTop: 16,
    marginBottom: 16,
    padding: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  accountTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  accountDescription: { marginTop: 6, color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
  accountActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  loginButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  loginButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  registerButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  registerButtonText: { color: colors.primaryDark, fontSize: 14, fontWeight: '700' },
  logoutButton: {
    marginTop: 16,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButtonText: { color: colors.primaryDark, fontSize: 14, fontWeight: '700' },
  demoNote: { marginTop: 12, color: colors.textSecondary, textAlign: 'center', fontSize: 12 },
  profileBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  sectionLabel: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: 16 },
  avatarWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    alignSelf: 'center',
    marginBottom: 18,
  },
  avatar: { width: 88, height: 88 },
  avatarPlaceholder: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  profileFields: { width: '100%' },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 7 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    color: colors.text,
    fontSize: 15,
    minHeight: 48,
  },
  readOnlyInput: { backgroundColor: colors.background, color: colors.textSecondary },
  saveBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 2,
    minHeight: 48,
    justifyContent: 'center',
  },
  saveText: { color: '#FFFFFF', fontWeight: '700' },
  modalBackdrop: {
    flexGrow: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(45,36,39,0.48)',
    padding: 20,
  },
  modalScroll: { flex: 1 },
  authCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  authTopRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  closeButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.secondary,
  },
  closeButtonText: { color: colors.text, fontSize: 24, lineHeight: 26 },
  authBrand: {
    color: colors.primaryDark,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  authEyebrow: {
    color: colors.textSecondary,
    fontSize: 10,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginTop: 3,
    marginBottom: 22,
  },
  authTitle: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  authDescription: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 7,
    marginBottom: 18,
    textAlign: 'center',
  },
  authInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    marginBottom: 12,
    backgroundColor: colors.surface,
  },
  authInput: {
    flex: 1,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 15,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    marginBottom: 12,
  },
  checkbox: {
    width: 21,
    height: 21,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkboxMark: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', lineHeight: 17 },
  rememberText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  authSubmitButton: {
    backgroundColor: colors.primary,
    minHeight: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  authSubmitText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  authSwitch: { paddingTop: 18, alignItems: 'center' },
  authSwitchText: { color: colors.primaryDark, fontSize: 14, fontWeight: '600' },
  continueShopping: { paddingTop: 18, alignItems: 'center' },
  continueShoppingText: {
    color: colors.textSecondary,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  authDemoNote: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 14,
    textAlign: 'center',
  },
});