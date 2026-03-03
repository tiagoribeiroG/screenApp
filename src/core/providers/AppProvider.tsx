import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { RootNavigator } from '../navigation/RootNavigator';
import { StyleSheet } from 'react-native';

/**
 * AppProvider — sets up all global context providers.
 * GestureHandlerRootView must wrap the entire app.
 */
export function AppProvider() {
    return (
        <GestureHandlerRootView style={styles.root}>
            <RootNavigator />
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
});
