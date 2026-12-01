export interface ISettingsStates {
    fontSize?: number;
    contrast?: string | false;
    [key: string]: string | number | boolean | undefined;
}

export interface ISettings {
    lang?: string;
    position?: string;
    states?: ISettingsStates;
    updatedAt?: Date;
}
