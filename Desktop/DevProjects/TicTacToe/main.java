import java.util.*;
public class main
{
	public static void main(String[] args)
	{
		Scanner in=new Scanner(System.in);
		System.out.println("WELCOME TO TICTACTOE!");
		System.out.println("-----------------------------");
		
		System.out.println("What is the name player 1?");
		String name=in.nextLine();
		System.out.println("What is the Symbol player 1? Enter only 1 character");
		char symbol=in.nextLine().charAt(0);
		Player p1=new Player(name, symbol);
		
		System.out.println("What is the name player 2?");
		name=in.nextLine();
		System.out.println("What is the Symbol player 1? Enter only 1 character");
		symbol=in.nextLine().charAt(0);
		Player p2=new Player(name, symbol);
		TicTacToe game=new TicTacToe(p1,p2,in);
		game.run();
	}
}