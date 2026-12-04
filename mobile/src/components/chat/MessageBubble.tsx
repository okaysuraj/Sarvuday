import React from 'react';
import { Text, View } from 'react-native';
import { IconTile } from '../common/Elements';

export interface MessageProps {
  id: string;
  text: string;
  sender: 'user' | 'ai' | 'therapist';
  timestamp: string;
}

export const MessageBubble: React.FC<{ message: MessageProps }> = ({ message }) => {
  const isUser = message.sender === 'user';
  return (
    <View
      className={
        'w-full flex-row mb-4 gap-2 items-end ' + (isUser ? 'justify-end' : 'justify-start')
      }
    >
      {!isUser && (
        <IconTile
          name={message.sender === 'ai' ? 'sparkles-outline' : 'medkit-outline'}
          size={30}
        />
      )}
      <View
        className={
          'max-w-[80%] px-4 py-3 rounded-3xl ' +
          (isUser ? 'bg-primary rounded-br-md' : 'bg-surface rounded-bl-md')
        }
      >
        <Text
          selectable
          className={'text-base leading-6 ' + (isUser ? 'text-on-primary' : 'text-on-surface')}
        >
          {message.text}
        </Text>
        {!!message.timestamp && (
          <Text
            className={
              'text-xs mt-2 text-right ' + (isUser ? 'text-on-primary' : 'text-on-surface-variant')
            }
          >
            {message.timestamp}
          </Text>
        )}
      </View>
    </View>
  );
};
