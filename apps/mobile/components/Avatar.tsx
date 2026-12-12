import React, { useState } from 'react'
import { View } from "react-native";
import { Image } from "expo-image";
import { Text } from "./ui/Text";

const avatarColors = [
  '#F97316', '#8B5CF6', '#0EA5E9', '#10B981',
  '#F59E0B', '#EC4899', '#6366F1', '#14B8A6',
]

function colorForName(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

/** Profile photo when `uri` is set, otherwise (or if it fails to load) coloured initials. */
export function Avatar({
  name,
  size = 36,
  uri,
}: {
  name: string;
  size?: number;
  uri?: string | null;
}) {
  const [failedUri, setFailedUri] = useState<string | null>(null)
  const color = colorForName(name || '?')
  const initials = name
    ? name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  if (uri && uri !== failedUri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}25` }}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={120}
        accessibilityLabel={`${name}'s profile photo`}
        onError={() => setFailedUri(uri)}
      />
    )
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: `${color}25`,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color, fontSize: size * 0.38, fontWeight: '800' }}>
        {initials}
      </Text>
    </View>
  )
}
