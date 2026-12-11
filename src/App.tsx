import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppStateProvider} from './hooks/AppStateContext';
import {RootNavigator} from './navigation/RootNavigator';
import {useAppTheme} from './theme/ThemeContext';

interface AppProps {
  open_screen?: string;
}

const ThemedRoot: React.FC<{openScreen?: string}> = ({openScreen}) => {
  const {theme} = useAppTheme();
  return (
    <>
      <StatusBar
        barStyle={theme.colors.statusBar}
        backgroundColor={theme.colors.background}
      />
      <RootNavigator initialOpenScreen={openScreen} />
    </>
  );
};

export const App: React.FC<AppProps> = ({open_screen}) => {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <ThemedRoot openScreen={open_screen} />
      </AppStateProvider>
    </SafeAreaProvider>
  );
};

export default App;
