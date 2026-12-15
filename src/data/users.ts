import type { User } from "@/types";

export const users: User[] = [
  { id: 1, name: "Ravi Sharma", username: "ravi", password: "manager123", role: "manager" },
  { id: 2, name: "Priya Nair", username: "priya", password: "emp123", role: "employee" },
  { id: 3, name: "Amit Verma", username: "amit", password: "emp123", role: "employee" },
  { id: 4, name: "Sneha Rao", username: "sneha", password: "emp123", role: "employee" },
  { id: 5, name: "Karan Mehta", username: "karan", password: "emp123", role: "employee" },
  { id: 6, name: "Divya Iyer", username: "divya", password: "emp123", role: "employee" },
  { id: 7, name: "Rohan Gupta", username: "rohan", password: "emp123", role: "employee" },
  { id: 8, name: "Ananya Das", username: "ananya", password: "emp123", role: "employee" },
  { id: 9, name: "Vikram Singh", username: "vikram", password: "emp123", role: "employee" },
  { id: 10, name: "Meera Joshi", username: "meera", password: "emp123", role: "employee" },
  { id: 11, name: "Arjun Reddy", username: "arjun", password: "emp123", role: "employee" },
  { id: 12, name: "Pooja Patel", username: "pooja", password: "emp123", role: "employee" },
  { id: 13, name: "Nikhil Bansal", username: "nikhil", password: "emp123", role: "employee" },
  { id: 14, name: "Kavya Menon", username: "kavya", password: "emp123", role: "employee" },
  { id: 15, name: "Saurabh Kulkarni", username: "saurabh", password: "emp123", role: "employee" },
  { id: 16, name: "Ishita Banerjee", username: "ishita", password: "emp123", role: "employee" },
  { id: 17, name: "Harsh Agarwal", username: "harsh", password: "emp123", role: "employee" },
  { id: 18, name: "Neha Kapoor", username: "neha", password: "emp123", role: "employee" },
  { id: 19, name: "Aditya Chauhan", username: "aditya", password: "emp123", role: "employee" },
  { id: 20, name: "Tanvi Deshmukh", username: "tanvi", password: "emp123", role: "employee" },
  { id: 21, name: "Siddharth Malhotra", username: "siddharth", password: "emp123", role: "employee" },
];

export function getEmployees(): User[] {
  return users
    .filter((user) => user.role === "employee")
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getUserById(id: number): User | undefined {
  return users.find((user) => user.id === id);
}

export function getUserEmail(username: string): string {
  return `${username.toLowerCase()}@xyztech.com`;
}

export function getUserByEmail(email: string): User | undefined {
  const normalized = email.trim().toLowerCase();
  return users.find((user) => getUserEmail(user.username) === normalized);
}
