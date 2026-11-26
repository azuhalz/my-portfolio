package main

import (
	"fmt"

	"golang.org/x/crypto/bcrypt"
)

func main() {
	var password string

	fmt.Print("Masukkan password admin baru: ")

	if _, err := fmt.Scanln(&password); err != nil {
		panic(err)
	}

	hash, err := bcrypt.GenerateFromPassword(
		[]byte(password),
		bcrypt.DefaultCost,
	)
	if err != nil {
		panic(err)
	}

	fmt.Println("\nPassword hash:")
	fmt.Println(string(hash))
}
