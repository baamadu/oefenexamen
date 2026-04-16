import { prisma } from "@/src/generated/prisma/lib/prisma";
import { hash } from "bcrypt";

type FormState = {
	error?: string;
}

export async function signup(prevState: FormState | undefined, formData: FormData): Promise<FormState | undefined> {
  // Valideer formuliervelden
	const email = formData.get('email') as string
	const password = formData.get('password') as string
	
	if (!email || !password) {
		return { error: 'Email and password are required' }
	}
	
	const userExists = await prisma.user.findUnique({
		where: {
			email: email
		}
	})

	if (userExists) {
		return { error: 'Email is al in gebruik' }
	}

	const hashedPassword = await hash(password, 10);
	
	await prisma.user.create({
		data: {
			email: email,
			name: email, // Use email as name for now
			password: hashedPassword,
		}
	});
	
	return undefined; // Success
}