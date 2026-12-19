import { Image } from 'expo-image';

export default function ProductImage({ uri, style, accessibilityLabel }) {
  return (
    <Image
      source={uri}
      style={style}
      contentFit="cover"
      cachePolicy="disk"
      transition={180}
      accessibilityLabel={accessibilityLabel}
    />
  );
}
