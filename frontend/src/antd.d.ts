declare module 'antd' {
  import React from 'react';
  
  export const Button: React.ComponentType<any>;
  export const Select: React.ComponentType<any> & {
    Option: React.ComponentType<any>;
  };
  export const Space: React.ComponentType<any>;
  export const Layout: React.ComponentType<any> & {
    Header: React.ComponentType<any>;
    Content: React.ComponentType<any>;
    Sider: React.ComponentType<any>;
  };
  export const Row: React.ComponentType<any>;
  export const Col: React.ComponentType<any>;
  export const Card: React.ComponentType<any>;
  export const Statistic: React.ComponentType<any>;
  export const Slider: React.ComponentType<any>;
  export const Alert: React.ComponentType<any>;
  export const Progress: React.ComponentType<any>;
  export const Badge: React.ComponentType<any>;
  export const Switch: React.ComponentType<any>;
  export const Tooltip: React.ComponentType<any>;
  export const message: any;
}
