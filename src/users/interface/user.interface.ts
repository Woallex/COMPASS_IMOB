export interface User {
    readonly id: number;
    name: string;
    readonly email: string;
    role: string;
    password: string;
}