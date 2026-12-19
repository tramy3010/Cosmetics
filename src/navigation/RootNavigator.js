import { useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useNavigationState } from '@react-navigation/native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
} from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CartScreen from '../screens/CartScreen';
import DiscoverScreen, { CATEGORIES } from '../screens/DiscoverScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RoutineScreen from '../screens/RoutineScreen';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();
const DiscoverStack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

const MAIN_ITEMS = [
  {
    key: 'Discover',
    label: 'Khám phá',
    icon: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  },
  {
    key: 'Routine',
    label: 'Routine',
    icon: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  },
  {
    key: 'Bag',
    label: 'Beauty Bag',
    icon: { ios: 'bag.fill', android: 'shopping_bag', web: 'shopping_bag' },
  },
  {
    key: 'Profile',
    label: 'Cá nhân',
    icon: { ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' },
  },
];

const CATEGORY_ICONS = {
  'Tất cả': { ios: 'square.grid.2x2.fill', android: 'grid_view', web: 'grid_view' },
  Serum: { ios: 'drop.fill', android: 'water_drop', web: 'water_drop' },
  'Chống nắng': { ios: 'sun.max.fill', android: 'wb_sunny', web: 'wb_sunny' },
  'Son môi': { ios: 'paintpalette.fill', android: 'palette', web: 'palette' },
  'Dưỡng ẩm': { ios: 'humidity.fill', android: 'humidity_high', web: 'humidity_high' },
  'Làm sạch': { ios: 'bubbles.and.sparkles', android: 'soap', web: 'soap' },
};

function getActiveTabName(drawerState) {
  const mainRoute = drawerState?.routes?.find((route) => route.name === 'MainTabs');
  const tabState = mainRoute?.state;
  if (!tabState?.routes?.length) return 'Discover';
  return tabState.routes[tabState.index]?.name ?? 'Discover';
}

function getActiveCategory(drawerState) {
  const mainRoute = drawerState?.routes?.find((route) => route.name === 'MainTabs');
  const tabState = mainRoute?.state;
  const activeTab = tabState?.routes?.[tabState.index];
  if (activeTab?.name !== 'Discover') return null;

  const discoverRoute = activeTab.state?.routes?.find(
    (route) => route.name === 'DiscoverMain',
  );
  const category = discoverRoute?.params?.category;
  return CATEGORIES.includes(category) ? category : 'Tất cả';
}

function CustomDrawerContent(props) {
  const { navigation } = props;
  const activeTab = useNavigationState(getActiveTabName);
  const activeCategory = useNavigationState(getActiveCategory);
  const filterRequestIdRef = useRef(0);

  const goToTab = (tabName) => {
    navigation.navigate('MainTabs', {
      screen: tabName,
      ...(tabName === 'Discover' ? { params: { screen: 'DiscoverMain' } } : {}),
    });
    navigation.closeDrawer();
  };

  const selectCategory = (category) => {
    filterRequestIdRef.current += 1;
    navigation.navigate('MainTabs', {
      screen: 'Discover',
      params: {
        screen: 'DiscoverMain',
        params: { category, filterRequestId: filterRequestIdRef.current },
      },
    });
    navigation.closeDrawer();
  };

  return (
    <DrawerContentScrollView {...props} style={styles.drawerContainer}>
      <View style={styles.brandRow}>
        <View style={styles.brandIconWrap}>
          <SymbolView
            name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
            tintColor={colors.primaryDark}
            size={20}
          />
        </View>
        <Text style={styles.drawerBrand}>Lumi Routine</Text>
      </View>
      {MAIN_ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        return (
          <TouchableOpacity
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            style={[styles.navItem, isActive && styles.navItemActive]}
            onPress={() => goToTab(item.key)}
          >
            <View style={styles.itemContent}>
              <SymbolView
                name={item.icon}
                tintColor={isActive ? '#FFFFFF' : colors.primaryDark}
                size={20}
                style={styles.itemIcon}
              />
              <Text style={[styles.navItemText, isActive && styles.navItemTextActive]}>
                {item.label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}

      <Text style={styles.sectionLabel}>DANH MỤC</Text>
      {CATEGORIES.map((category) => {
        const isActive = activeTab === 'Discover' && activeCategory === category;
        return (
          <TouchableOpacity
            key={category}
            accessibilityRole="button"
            accessibilityLabel={`Lọc danh mục ${category}`}
            style={[styles.catItem, isActive && styles.catItemActive]}
            onPress={() => selectCategory(category)}
          >
            <View style={styles.itemContent}>
              <SymbolView
                name={CATEGORY_ICONS[category] || CATEGORY_ICONS['Tất cả']}
                tintColor={isActive ? colors.primaryDark : colors.textSecondary}
                size={19}
                style={styles.itemIcon}
              />
              <Text style={[styles.catText, isActive && styles.catTextActive]}>
                {category}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </DrawerContentScrollView>
  );
}

function HeaderMenuButton({ navigation }) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="Mở menu"
      onPress={() => navigation.openDrawer()}
      style={styles.menuBtn}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <SymbolView
        name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }}
        tintColor={colors.text}
        size={23}
      />
    </TouchableOpacity>
  );
}

function DiscoverStackNavigator({ navigation }) {
  return (
    <DiscoverStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text, fontSize: 17, fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <DiscoverStack.Screen
        name="DiscoverMain"
        component={DiscoverScreen}
        options={{
          title: 'Khám phá',
          headerLeft: () => <HeaderMenuButton navigation={navigation} />,
        }}
      />
      <DiscoverStack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ title: 'Chi tiết sản phẩm' }}
      />
    </DiscoverStack.Navigator>
  );
}

function MainTabs({ navigation }) {
  const screenOptions = {
    headerStyle: { backgroundColor: colors.background },
    headerTintColor: colors.text,
    headerTitleStyle: { color: colors.text, fontSize: 17, fontWeight: '700' },
    headerShadowVisible: false,
    headerLeft: () => <HeaderMenuButton navigation={navigation} />,
  };

  return (
    <Tab.Navigator
      screenOptions={{ tabBarStyle: { display: 'none' } }}
    >
      <Tab.Screen name="Discover" options={{ headerShown: false, title: 'Khám phá' }}>
        {() => <DiscoverStackNavigator navigation={navigation} />}
      </Tab.Screen>
      <Tab.Screen
        name="Routine"
        component={RoutineScreen}
        options={{ ...screenOptions, title: 'Routine' }}
      />
      <Tab.Screen
        name="Bag"
        component={CartScreen}
        options={{ ...screenOptions, title: 'Beauty Bag' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ ...screenOptions, title: 'Cá nhân' }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Drawer.Navigator
        screenOptions={{
          headerShown: false,
          swipeEnabled: true,
          drawerPosition: 'left',
          drawerStyle: { width: '78%', backgroundColor: colors.surface },
        }}
        drawerContent={(props) => <CustomDrawerContent {...props} />}
      >
        <Drawer.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ title: 'Trang chủ' }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingTop: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 28,
    paddingBottom: 18,
  },
  brandIconWrap: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.secondary,
  },
  drawerBrand: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  navItem: {
    marginHorizontal: 12,
    marginVertical: 3,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 24,
  },
  navItemActive: {
    backgroundColor: colors.primary,
  },
  navItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  navItemTextActive: {
    color: '#FFFFFF',
  },
  itemContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  itemIcon: { width: 22, height: 22 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.textSecondary,
    paddingHorizontal: 60,
    marginTop: 20,
    marginBottom: 8,
  },
  catItem: {
    marginHorizontal: 12,
    marginVertical: 3,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 24,
  },
  catItemActive: { backgroundColor: colors.secondary },
  catText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  catTextActive: { color: colors.primaryDark },
  menuBtn: {
    marginLeft: 8,
    marginRight: 12,
    paddingHorizontal: 4,
  },
});