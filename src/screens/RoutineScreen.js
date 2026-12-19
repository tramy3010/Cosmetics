import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  SchedulableTriggerInputTypes,
  setNotificationChannelAsync,
} from 'expo-notifications';
import { useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    Platform,
    SafeAreaView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductImage from '../components/product-image';
import { useDispatch, useSelector } from 'react-redux';
import {
  removeFromRoutine,
  setReminderEnabled,
  setReminderNotificationId,
  setReminderTime,
} from '../redux/routineSlice';
import { colors } from '../theme/colors';

const ANDROID_REMINDER_CHANNEL = 'skincare-reminders';

async function scheduleDailyReminder(period, time) {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(ANDROID_REMINDER_CHANNEL, {
      name: 'Nhắc giờ skincare',
      importance: AndroidImportance.DEFAULT,
    });
  }

  const permission = await requestPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Bạn chưa cấp quyền gửi thông báo cho ứng dụng.');
  }

  const [hour, minute] = time.split(':').map(Number);
  return scheduleNotificationAsync({
    content: {
      title: period === 'AM' ? '☀️ Skincare buổi sáng' : '🌙 Skincare buổi tối',
      body: `Đến giờ chăm sóc da với Lumi Routine rồi nè! (${time})`,
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      ...(Platform.OS === 'android' ? { channelId: ANDROID_REMINDER_CHANNEL } : {}),
    },
  });
}

async function replaceDailyReminder(period, time, existingId) {
  const nextId = await scheduleDailyReminder(period, time);
  if (existingId) {
    try {
      await cancelScheduledNotificationAsync(existingId);
    } catch (error) {
      try {
        await cancelScheduledNotificationAsync(nextId);
      } catch (cleanupError) {
        throw new Error(
          `${error.message} Không thể dọn lịch nhắc mới: ${cleanupError.message}`
        );
      }
      throw error;
    }
  }
  return nextId;
}

export default function RoutineScreen() {
  const dispatch = useDispatch();
  const [slot, setSlot] = useState('morning'); // 'morning' | 'night'
  const [timeModalVisible, setTimeModalVisible] = useState(false);
  const [hourInput, setHourInput] = useState('');
  const [minuteInput, setMinuteInput] = useState('');

  const items = useSelector((state) => state.routine?.[slot] || []);
  const reminders = useSelector((state) => state.routine?.reminders || {});
  const period = slot === 'morning' ? 'AM' : 'PM';
  const enabled = !!reminders?.[period];
  const reminderTime = reminders?.times?.[period] || (period === 'AM' ? '08:00' : '21:00');
  const notificationId = reminders?.notificationIds?.[period];

  const openTimeSettings = () => {
    const [hour, minute] = reminderTime.split(':');
    setHourInput(hour);
    setMinuteInput(minute);
    setTimeModalVisible(true);
  };

  const toggleReminder = async (value) => {
    if (value) {
      try {
        const id = await replaceDailyReminder(period, reminderTime, notificationId);
        dispatch(setReminderNotificationId({ period, notificationId: id }));
        dispatch(setReminderEnabled({ period, enabled: true }));
        Alert.alert('Đã bật', `Bạn sẽ được nhắc mỗi ngày lúc ${reminderTime}.`);
      } catch (error) {
        Alert.alert('Không thể bật nhắc giờ', error.message);
      }
      return;
    }

    try {
      if (notificationId) {
        await cancelScheduledNotificationAsync(notificationId);
      }
      dispatch(setReminderNotificationId({ period, notificationId: null }));
      dispatch(setReminderEnabled({ period, enabled: false }));
    } catch (error) {
      Alert.alert('Không thể tắt nhắc giờ', error.message);
    }
  };

  const saveReminderTime = async () => {
    const hour = Number(hourInput);
    const minute = Number(minuteInput);
    const validHour = /^\d{1,2}$/.test(hourInput) && hour >= 0 && hour <= 23;
    const validMinute = /^\d{1,2}$/.test(minuteInput) && minute >= 0 && minute <= 59;

    if (!validHour || !validMinute) {
      Alert.alert('Giờ chưa hợp lệ', 'Hãy nhập giờ từ 00–23 và phút từ 00–59.');
      return;
    }

    const nextTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    try {
      if (enabled) {
        const id = await replaceDailyReminder(period, nextTime, notificationId);
        dispatch(setReminderNotificationId({ period, notificationId: id }));
      }
      dispatch(setReminderTime({ period, time: nextTime }));
      setTimeModalVisible(false);
      Alert.alert(
        'Đã lưu giờ nhắc',
        enabled
          ? `Routine ${period} sẽ nhắc mỗi ngày lúc ${nextTime}.`
          : `Đã lưu ${nextTime}. Bật nhắc giờ để nhận thông báo mỗi ngày.`
      );
    } catch (error) {
      Alert.alert('Không thể cập nhật giờ nhắc', error.message);
    }
  };

  const handleDelete = (product) => {
    Alert.alert('Xóa khỏi Routine', `Xóa "${product.name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => dispatch(removeFromRoutine({ slot, productId: product.id })),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, slot === 'morning' && styles.tabActive]}
          onPress={() => setSlot('morning')}
        >
          <Text style={[styles.tabText, slot === 'morning' && styles.tabTextActive]}>
            ☀️ Sáng (AM)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, slot === 'night' && styles.tabActive]}
          onPress={() => setSlot('night')}
        >
          <Text style={[styles.tabText, slot === 'night' && styles.tabTextActive]}>
            🌙 Tối (PM)
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.reminderBox}>
        <View style={styles.reminderTopRow}>
          <View style={styles.reminderInfo}>
            <Text style={styles.reminderText}>Nhắc giờ skincare ({period})</Text>
            <Text style={styles.reminderTime}>Mỗi ngày lúc {reminderTime}</Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={toggleReminder}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.surface}
          />
        </View>
        <TouchableOpacity style={styles.changeTimeButton} onPress={openTimeSettings}>
          <Text style={styles.changeTimeText}>Đổi giờ nhắc</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={items.length ? styles.listContent : styles.emptyList}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Chưa có bước nào. Vào chi tiết sản phẩm để lưu vào chu trình.
          </Text>
        }
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <ProductImage uri={item.image} style={styles.img} accessibilityLabel={item.name} />
            <View style={{ flex: 1 }}>
              <Text style={styles.step}>Bước {index + 1}</Text>
              <Text style={styles.name}>{item.name}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item)}>
              <Text style={styles.delete}>Xóa</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal
        visible={timeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTimeModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.timeModal}>
            <Text style={styles.modalTitle}>Cài giờ nhắc {period}</Text>
            <Text style={styles.modalDescription}>Chọn giờ nhắc hằng ngày theo giờ của bạn.</Text>
            <View style={styles.timeInputRow}>
              <TextInput
                style={styles.timeInput}
                value={hourInput}
                onChangeText={setHourInput}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="08"
                placeholderTextColor={colors.textSecondary}
                selectTextOnFocus
                accessibilityLabel="Giờ"
              />
              <Text style={styles.timeSeparator}>:</Text>
              <TextInput
                style={styles.timeInput}
                value={minuteInput}
                onChangeText={setMinuteInput}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="00"
                placeholderTextColor={colors.textSecondary}
                selectTextOnFocus
                accessibilityLabel="Phút"
              />
            </View>
            <Text style={styles.timeFormatHint}>Định dạng 24 giờ · ví dụ 07:30</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setTimeModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveTimeButton} onPress={saveReminderTime}>
                <Text style={styles.saveTimeText}>Lưu giờ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  tabs: { flexDirection: 'row', gap: 10, marginTop: 16, marginBottom: 14 },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { fontWeight: '600', color: colors.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  reminderBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  reminderTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reminderInfo: { flex: 1, paddingRight: 12 },
  reminderText: { fontWeight: '600', color: colors.text, fontSize: 14 },
  reminderTime: { color: colors.primaryDark, fontSize: 13, fontWeight: '700', marginTop: 6 },
  changeTimeButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.secondary,
  },
  changeTimeText: { color: colors.primaryDark, fontSize: 13, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(45,36,39,0.48)',
    padding: 20,
  },
  timeModal: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 22,
  },
  modalTitle: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  modalDescription: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  timeInputRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  timeInput: {
    width: 76,
    height: 64,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  timeSeparator: { color: colors.text, fontSize: 28, fontWeight: '700', marginHorizontal: 12 },
  timeFormatHint: {
    color: colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 24 },
  cancelButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: { color: colors.text, fontWeight: '700' },
  saveTimeButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveTimeText: { color: '#FFFFFF', fontWeight: '700' },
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
  img: { width: 64, height: 64, borderRadius: 12, backgroundColor: colors.secondary },
  step: { fontSize: 11, color: colors.primaryDark, fontWeight: '700', marginBottom: 4 },
  name: { fontSize: 14, fontWeight: '600', color: colors.text, lineHeight: 19 },
  delete: { color: colors.danger, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 6 },
  listContent: { paddingBottom: 24 },
  emptyList: { flexGrow: 1, justifyContent: 'center', paddingBottom: 24 },
  empty: {
    textAlign: 'center',
    color: colors.textSecondary,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 22,
    fontSize: 14,
    lineHeight: 21,
  },
});