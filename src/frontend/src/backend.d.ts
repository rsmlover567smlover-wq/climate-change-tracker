import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface City {
    latitude: number;
    country: string;
    precipitation: number;
    temperature: number;
    temperatureAnomaly: number;
    name: string;
    humidity: bigint;
    weatherCondition: string;
    longitude: number;
}
export interface GlobalStats {
    totalCities: bigint;
    averageTemperature: number;
    hottestCity: string;
    coldestCity: string;
}
export interface Story {
    title: string;
    description: string;
    imageUrl: string;
    timestamp: Time;
}
export interface backendInterface {
    addCity(city: City): Promise<void>;
    addStory(story: Story): Promise<void>;
    getAllCities(): Promise<Array<City>>;
    getAllStories(): Promise<Array<Story>>;
    getCity(name: string): Promise<City | null>;
    getGlobalStats(): Promise<GlobalStats | null>;
    getStory(title: string): Promise<Story | null>;
    searchCities(searchText: string): Promise<Array<City>>;
}
